import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RequisitionInput } from '../../models/requisition.model';
import { Product } from '../../models/product.model';
import { ApiError } from '../../models/api-error.model';
import { RequisitionService } from '../../services/requisition.service';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { applyBackendFieldErrors, getControlErrorMessage } from '../../shared/utils/form-errors.util';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent],
  templateUrl: './requisition-form.component.html',
})
export class RequisitionFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RequisitionService);
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(NotificationService);
  readonly requisitionId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly products = signal<Product[]>([]);
  readonly form = this.fb.nonNullable.group({
    requestNumber: ['', [Validators.required, Validators.maxLength(50)]],
    requestDate: ['', Validators.required],
    department: ['', [Validators.required, Validators.maxLength(100)]],
    requestedBy: ['', [Validators.required, Validators.maxLength(150)]],
    requiredDate: ['', Validators.required],
    productId: [0, [Validators.required, Validators.min(1)]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    estimatedPrice: [0, [Validators.required, Validators.min(0)]],
    remarks: [''],
  });

  ngOnInit(): void {
    this.loadProducts();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (Number.isFinite(id) && id > 0) { this.requisitionId.set(id); this.load(id); }
      else this.errorMessage.set('Invalid requisition ID.');
    }
  }
  private loadProducts(): void {
    this.productService.getAll({ status: 'ACTIVE' }).subscribe({
      next: (rows) => this.products.set(rows),
      error: (err: unknown) => this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load active products.'),
    });
  }
  private load(id: number): void {
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => {
        if (row.status !== 'DRAFT') { this.errorMessage.set('Only draft requisitions can be edited.'); this.loading.set(false); return; }
        this.form.patchValue({ requestNumber: row.requestNumber, requestDate: row.requestDate, department: row.department, requestedBy: row.requestedBy, requiredDate: row.requiredDate, productId: row.productId, quantity: row.quantity, estimatedPrice: row.estimatedPrice, remarks: row.remarks ?? '' });
        this.loading.set(false);
      },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load requisition.'); this.loading.set(false); },
    });
  }
  fieldError(name: keyof typeof this.form.controls, label: string): string | null {
    return getControlErrorMessage(this.form.controls[name], label);
  }
  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.form.value.requiredDate && this.form.value.requestDate && this.form.value.requiredDate < this.form.value.requestDate) {
      this.form.controls.requiredDate.setErrors({ requiredDateBeforeRequest: true });
      return;
    }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload: RequisitionInput = { requestNumber: raw.requestNumber.trim(), requestDate: raw.requestDate, department: raw.department.trim(), requestedBy: raw.requestedBy.trim(), requiredDate: raw.requiredDate, productId: raw.productId, quantity: raw.quantity, estimatedPrice: raw.estimatedPrice, remarks: raw.remarks.trim() || null };
    const id = this.requisitionId();
    (id ? this.service.update(id, payload) : this.service.create(payload)).subscribe({
      next: (saved) => { this.saving.set(false); this.notifications.success(id ? 'Requisition updated.' : 'Requisition created.'); void this.router.navigate(['/requisitions', saved.id]); },
      error: (err: unknown) => { this.saving.set(false); this.errorMessage.set(applyBackendFieldErrors(this.form, err)); },
    });
  }
}
