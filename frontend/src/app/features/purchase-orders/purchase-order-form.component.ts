import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PurchaseOrderInput } from '../../models/purchase-order.model';
import { Quotation } from '../../models/quotation.model';
import { ApiError } from '../../models/api-error.model';
import { PurchaseOrderService } from '../../services/purchase-order.service';
import { QuotationService } from '../../services/quotation.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { applyBackendFieldErrors, getControlErrorMessage } from '../../shared/utils/form-errors.util';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent],
  templateUrl: './purchase-order-form.component.html',
})
export class PurchaseOrderFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(PurchaseOrderService);
  private readonly quotationService = inject(QuotationService);
  private readonly notifications = inject(NotificationService);
  readonly orderId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly acceptedQuotations = signal<Quotation[]>([]);
  readonly form = this.fb.nonNullable.group({
    poNumber: ['', [Validators.required, Validators.maxLength(50)]],
    quotationId: [0, [Validators.required, Validators.min(1)]],
    orderDate: ['', Validators.required],
    expectedDeliveryDate: [''],
    remarks: [''],
  });
  ngOnInit(): void {
    this.quotationService.getAll({ status: 'ACCEPTED' }).subscribe({
      next: (rows) => this.acceptedQuotations.set(rows),
      error: (err: unknown) => this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load accepted quotations.'),
    });
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (Number.isFinite(id) && id > 0) { this.orderId.set(id); this.load(id); }
      else this.errorMessage.set('Invalid purchase order ID.');
    }
  }
  private load(id: number): void {
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => {
        if (row.status !== 'DRAFT') { this.errorMessage.set('Only draft purchase orders can be edited.'); this.loading.set(false); return; }
        this.form.patchValue({ poNumber: row.poNumber, quotationId: row.quotationId, orderDate: row.orderDate, expectedDeliveryDate: row.expectedDeliveryDate ?? '', remarks: row.remarks ?? '' });
        this.loading.set(false);
      },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load purchase order.'); this.loading.set(false); },
    });
  }
  fieldError(name: keyof typeof this.form.controls, label: string): string | null { return getControlErrorMessage(this.form.controls[name], label); }
  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload: PurchaseOrderInput = { poNumber: raw.poNumber.trim(), quotationId: raw.quotationId, orderDate: raw.orderDate, expectedDeliveryDate: raw.expectedDeliveryDate || null, remarks: raw.remarks.trim() || null };
    const id = this.orderId();
    (id ? this.service.update(id, payload) : this.service.create(payload)).subscribe({
      next: (saved) => { this.saving.set(false); this.notifications.success(id ? 'Purchase order updated.' : 'Purchase order created.'); void this.router.navigate(['/purchase-orders', saved.id]); },
      error: (err: unknown) => { this.saving.set(false); this.errorMessage.set(applyBackendFieldErrors(this.form, err)); },
    });
  }
}
