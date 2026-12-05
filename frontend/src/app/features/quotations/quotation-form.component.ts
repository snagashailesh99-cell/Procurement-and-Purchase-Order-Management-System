import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { QuotationInput } from '../../models/quotation.model';
import { Requisition } from '../../models/requisition.model';
import { Supplier } from '../../models/supplier.model';
import { ApiError } from '../../models/api-error.model';
import { QuotationService } from '../../services/quotation.service';
import { RequisitionService } from '../../services/requisition.service';
import { SupplierService } from '../../services/supplier.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { applyBackendFieldErrors, getControlErrorMessage } from '../../shared/utils/form-errors.util';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent],
  templateUrl: './quotation-form.component.html',
})
export class QuotationFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(QuotationService);
  private readonly requisitionService = inject(RequisitionService);
  private readonly supplierService = inject(SupplierService);
  private readonly notifications = inject(NotificationService);
  readonly quotationId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly requisitions = signal<Requisition[]>([]);
  readonly suppliers = signal<Supplier[]>([]);
  readonly form = this.fb.nonNullable.group({
    quotationNumber: ['', [Validators.required, Validators.maxLength(50)]],
    requisitionId: [0, [Validators.required, Validators.min(1)]],
    supplierId: [0, [Validators.required, Validators.min(1)]],
    quotationDate: ['', Validators.required],
    validityDate: ['', Validators.required],
    quotedAmount: [0, [Validators.required, Validators.min(0)]],
    deliveryDays: [1, [Validators.required, Validators.min(1)]],
    remarks: [''],
  });
  ngOnInit(): void {
    this.requisitionService.getAll({ status: 'APPROVED' }).subscribe({
      next: (rows) => this.requisitions.set(rows),
      error: (err: unknown) => this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load approved requisitions.'),
    });
    this.supplierService.getAll({ status: 'ACTIVE' }).subscribe({
      next: (rows) => this.suppliers.set(rows),
      error: (err: unknown) => this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load active suppliers.'),
    });
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (Number.isFinite(id) && id > 0) { this.quotationId.set(id); this.load(id); }
      else this.errorMessage.set('Invalid quotation ID.');
    }
  }
  private load(id: number): void {
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => {
        if (row.status !== 'PENDING') { this.errorMessage.set('Only pending quotations can be edited.'); this.loading.set(false); return; }
        this.form.patchValue({ quotationNumber: row.quotationNumber, requisitionId: row.requisitionId, supplierId: row.supplierId, quotationDate: row.quotationDate, validityDate: row.validityDate, quotedAmount: row.quotedAmount, deliveryDays: row.deliveryDays, remarks: row.remarks ?? '' });
        this.loading.set(false);
      },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load quotation.'); this.loading.set(false); },
    });
  }
  fieldError(name: keyof typeof this.form.controls, label: string): string | null { return getControlErrorMessage(this.form.controls[name], label); }
  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.form.value.validityDate && this.form.value.quotationDate && this.form.value.validityDate < this.form.value.quotationDate) {
      this.form.controls.validityDate.setErrors({ validityBeforeQuotation: true }); return;
    }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload: QuotationInput = { quotationNumber: raw.quotationNumber.trim(), requisitionId: raw.requisitionId, supplierId: raw.supplierId, quotationDate: raw.quotationDate, validityDate: raw.validityDate, quotedAmount: raw.quotedAmount, deliveryDays: raw.deliveryDays, remarks: raw.remarks.trim() || null };
    const id = this.quotationId();
    (id ? this.service.update(id, payload) : this.service.create(payload)).subscribe({
      next: (saved) => { this.saving.set(false); this.notifications.success(id ? 'Quotation updated.' : 'Quotation created.'); void this.router.navigate(['/quotations', saved.id]); },
      error: (err: unknown) => { this.saving.set(false); this.errorMessage.set(applyBackendFieldErrors(this.form, err)); },
    });
  }
}
