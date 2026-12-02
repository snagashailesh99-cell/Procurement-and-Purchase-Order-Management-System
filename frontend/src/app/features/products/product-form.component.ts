import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { ApiError } from '../../models/api-error.model';
import { ProductInput } from '../../models/product.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import {
  applyBackendFieldErrors,
  getControlErrorMessage,
} from '../../shared/utils/form-errors.util';

const PRICE_PATTERN = /^\d{1,13}(\.\d{1,2})?$/;

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
  ],
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(NotificationService);

  readonly productId = signal<number | null>(null);
  readonly isEditMode = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    productName: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(1000)]],
    unit: ['', [Validators.required, Validators.maxLength(30)]],
    standardPrice: [
      0,
      [Validators.required, Validators.min(0), Validators.pattern(PRICE_PATTERN)],
    ],
    active: [true],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (Number.isFinite(id) && id > 0) {
        this.productId.set(id);
        this.isEditMode.set(true);
        this.loadProduct(id);
      } else {
        this.errorMessage.set('Invalid product ID.');
      }
    }
  }

  private loadProduct(id: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.productService.getById(id).subscribe({
      next: (product) => {
        this.form.patchValue({
          sku: product.sku,
          productName: product.productName,
          description: product.description ?? '',
          unit: product.unit,
          standardPrice: product.standardPrice,
          active: product.active,
        });
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load product.');
        this.loading.set(false);
      },
    });
  }

  fieldError(controlName: keyof typeof this.form.controls, label: string): string | null {
    const control = this.form.controls[controlName];
    if (
      controlName === 'standardPrice' &&
      control.errors?.['pattern'] &&
      (control.touched || control.dirty)
    ) {
      return 'Standard price must be a non-negative amount with up to 2 decimal places.';
    }
    return getControlErrorMessage(control, label);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const trimmedDescription = raw.description.trim();
    const payload: ProductInput = {
      sku: raw.sku.trim(),
      productName: raw.productName.trim(),
      description: trimmedDescription ? trimmedDescription : null,
      unit: raw.unit.trim(),
      standardPrice: Number(raw.standardPrice),
      active: raw.active,
    };

    const id = this.productId();
    const request$ = id ? this.productService.update(id, payload) : this.productService.create(payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notifications.success(
          id
            ? `Product "${saved.productName}" updated.`
            : `Product "${saved.productName}" created.`
        );
        void this.router.navigate(['/products', saved.id]);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        const msg = applyBackendFieldErrors(this.form, err);
        this.errorMessage.set(msg);
      },
    });
  }
}
