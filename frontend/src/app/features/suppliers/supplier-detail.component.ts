import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SupplierService } from '../../services/supplier.service';
import { NotificationService } from '../../services/notification.service';
import { Supplier, SupplierStatus } from '../../models/supplier.model';
import { ApiError } from '../../models/api-error.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-supplier-detail',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
    StatusBadgeComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './supplier-detail.component.html',
})
export class SupplierDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly supplierService = inject(SupplierService);
  private readonly notifications = inject(NotificationService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly supplier = signal<Supplier | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly confirmType = signal<'delete' | 'status' | null>(null);
  readonly actionBusy = signal(false);

  readonly mapQuery = computed<string>(() => {
    const current = this.supplier();
    if (!current) return '';
    const address = (current.address ?? '').trim();
    const city = (current.city ?? '').trim();
    const parts: string[] = [];
    if (address) {
      parts.push(address);
    }
    if (city && city.toLowerCase() !== address.toLowerCase()) {
      parts.push(city);
    }
    return parts.join(', ');
  });

  readonly googleMapsSearchUrl = computed<string | null>(() =>
    this.buildGoogleMapsSearchUrl(this.mapQuery())
  );

  readonly hasGoogleMapsEmbedKey = computed<boolean>(
    () => (environment.googleMapsEmbedApiKey ?? '').trim().length > 0
  );

  readonly googleMapsEmbedUrl = computed<SafeResourceUrl | null>(() =>
    this.getSafeGoogleMapsEmbedUrl(this.mapQuery(), environment.googleMapsEmbedApiKey ?? '')
  );

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.errorMessage.set('Invalid supplier ID.');
      this.loading.set(false);
      return;
    }
    this.loadSupplier(id);
  }

  loadSupplier(id = Number(this.route.snapshot.paramMap.get('id'))): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.supplierService.getById(id).subscribe({
      next: (data) => {
        this.supplier.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load supplier.');
        this.loading.set(false);
      },
    });
  }

  buildGoogleMapsSearchUrl(query: string): string | null {
    const trimmed = query.trim();
    if (!trimmed) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
  }

  getSafeGoogleMapsEmbedUrl(query: string, apiKey: string): SafeResourceUrl | null {
    const trimmedQuery = query.trim();
    const trimmedKey = apiKey.trim();
    if (!trimmedQuery || !trimmedKey) return null;
    const url = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(trimmedKey)}&q=${encodeURIComponent(trimmedQuery)}`;
    if (!url.startsWith('https://www.google.com/maps/embed/v1/place?')) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  confirmTitle(): string {
    const current = this.supplier();
    if (!current) return '';
    if (this.confirmType() === 'delete') return 'Delete Supplier';
    return current.status === 'ACTIVE' ? 'Deactivate Supplier' : 'Activate Supplier';
  }

  confirmMessage(): string {
    const current = this.supplier();
    if (!current) return '';
    if (this.confirmType() === 'delete') {
      return `Permanently delete supplier "${current.companyName}" (${current.supplierCode})? Suppliers referenced by quotations or purchase orders cannot be deleted.`;
    }
    const verb = current.status === 'ACTIVE' ? 'deactivate' : 'activate';
    return `Are you sure you want to ${verb} "${current.companyName}"?`;
  }

  executeConfirmed(): void {
    const current = this.supplier();
    const type = this.confirmType();
    if (!current || !type) return;

    this.actionBusy.set(true);
    if (type === 'delete') {
      this.supplierService.delete(current.id).subscribe({
        next: () => {
          this.notifications.success(`Supplier "${current.companyName}" deleted.`);
          this.actionBusy.set(false);
          this.confirmType.set(null);
          void this.router.navigate(['/suppliers']);
        },
        error: (err: unknown) => {
          this.notifications.error(err instanceof ApiError ? err.message : 'Unable to delete supplier.');
          this.actionBusy.set(false);
          this.confirmType.set(null);
        },
      });
    } else {
      const nextStatus: SupplierStatus = current.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      this.supplierService.updateStatus(current.id, nextStatus).subscribe({
        next: (updated) => {
          this.supplier.set(updated);
          this.notifications.success(`Supplier "${updated.companyName}" marked as ${updated.status}.`);
          this.actionBusy.set(false);
          this.confirmType.set(null);
        },
        error: (err: unknown) => {
          this.notifications.error(
            err instanceof ApiError ? err.message : 'Unable to update supplier status.'
          );
          this.actionBusy.set(false);
          this.confirmType.set(null);
        },
      });
    }
  }
}
