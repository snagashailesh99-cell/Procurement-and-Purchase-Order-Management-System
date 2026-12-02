import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { Product } from '../../models/product.model';
import { ApiError } from '../../models/api-error.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
    StatusBadgeComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(NotificationService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly confirmType = signal<'delete' | 'toggleActive' | null>(null);
  readonly actionBusy = signal(false);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.errorMessage.set('Invalid product ID.');
      this.loading.set(false);
      return;
    }
    this.loadProduct(id);
  }

  loadProduct(id = Number(this.route.snapshot.paramMap.get('id'))): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.productService.getById(id).subscribe({
      next: (data) => {
        this.product.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load product.');
        this.loading.set(false);
      },
    });
  }

  confirmTitle(): string {
    const current = this.product();
    if (!current) return '';
    if (this.confirmType() === 'delete') return 'Delete Product';
    return current.active ? 'Deactivate Product' : 'Activate Product';
  }

  confirmMessage(): string {
    const current = this.product();
    if (!current) return '';
    if (this.confirmType() === 'delete') {
      return `Permanently delete product "${current.productName}" (${current.sku})? Products referenced by requisitions cannot be deleted.`;
    }
    const verb = current.active ? 'mark as inactive' : 'mark as active';
    return `Are you sure you want to ${verb} "${current.productName}"?`;
  }

  executeConfirmed(): void {
    const current = this.product();
    const type = this.confirmType();
    if (!current || !type) return;

    this.actionBusy.set(true);
    if (type === 'delete') {
      this.productService.delete(current.id).subscribe({
        next: () => {
          this.notifications.success(`Product "${current.productName}" deleted.`);
          this.actionBusy.set(false);
          this.confirmType.set(null);
          void this.router.navigate(['/products']);
        },
        error: (err: unknown) => {
          this.notifications.error(err instanceof ApiError ? err.message : 'Unable to delete product.');
          this.actionBusy.set(false);
          this.confirmType.set(null);
        },
      });
    } else {
      this.productService
        .update(current.id, {
          sku: current.sku,
          productName: current.productName,
          description: current.description,
          unit: current.unit,
          standardPrice: current.standardPrice,
          active: !current.active,
        })
        .subscribe({
          next: (updated) => {
            this.product.set(updated);
            this.notifications.success(
              `Product "${updated.productName}" marked as ${updated.active ? 'ACTIVE' : 'INACTIVE'}.`
            );
            this.actionBusy.set(false);
            this.confirmType.set(null);
          },
          error: (err: unknown) => {
            this.notifications.error(
              err instanceof ApiError ? err.message : 'Unable to update product status.'
            );
            this.actionBusy.set(false);
            this.confirmType.set(null);
          },
        });
    }
  }
}
