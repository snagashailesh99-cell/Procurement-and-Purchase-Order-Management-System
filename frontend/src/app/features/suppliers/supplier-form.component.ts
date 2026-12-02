import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupplierService } from '../../services/supplier.service';
import { NotificationService } from '../../services/notification.service';
import { ApiError } from '../../models/api-error.model';
import { SupplierInput } from '../../models/supplier.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import {
  applyBackendFieldErrors,
  getControlErrorMessage,
} from '../../shared/utils/form-errors.util';

const PHONE_PATTERN = /^(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+]?[0-9(). -]+$/;

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
  ],
  templateUrl: './supplier-form.component.html',
})
export class SupplierFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly supplierService = inject(SupplierService);
  private readonly notifications = inject(NotificationService);

  readonly supplierId = signal<number | null>(null);
  readonly isEditMode = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    supplierCode: ['', [Validators.required, Validators.maxLength(50)]],
    companyName: ['', [Validators.required, Validators.maxLength(150)]],
    contactPerson: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phone: ['', [Validators.required, Validators.maxLength(30), Validators.pattern(PHONE_PATTERN)]],
    address: ['', [Validators.required, Validators.maxLength(500)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (Number.isFinite(id) && id > 0) {
        this.supplierId.set(id);
        this.isEditMode.set(true);
        this.loadSupplier(id);
      } else {
        this.errorMessage.set('Invalid supplier ID.');
      }
    }
  }

  private loadSupplier(id: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.supplierService.getById(id).subscribe({
      next: (supplier) => {
        this.form.patchValue({
          supplierCode: supplier.supplierCode,
          companyName: supplier.companyName,
          contactPerson: supplier.contactPerson,
          email: supplier.email,
          phone: supplier.phone,
          address: supplier.address,
          city: supplier.city,
        });
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load supplier.');
        this.loading.set(false);
      },
    });
  }

  fieldError(controlName: keyof typeof this.form.controls, label: string): string | null {
    const control = this.form.controls[controlName];
    if (controlName === 'phone' && control.errors?.['pattern'] && (control.touched || control.dirty)) {
      return 'Phone must contain 7 to 15 digits and valid phone punctuation.';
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
    const payload: SupplierInput = {
      supplierCode: raw.supplierCode.trim(),
      companyName: raw.companyName.trim(),
      contactPerson: raw.contactPerson.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      address: raw.address.trim(),
      city: raw.city.trim(),
    };

    const id = this.supplierId();
    const request$ = id ? this.supplierService.update(id, payload) : this.supplierService.create(payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notifications.success(
          id
            ? `Supplier "${saved.companyName}" updated.`
            : `Supplier "${saved.companyName}" created.`
        );
        void this.router.navigate(['/suppliers', saved.id]);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        const msg = applyBackendFieldErrors(this.form, err);
        this.errorMessage.set(msg);
      },
    });
  }
}
