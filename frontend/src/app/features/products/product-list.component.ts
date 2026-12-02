import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { Product } from '../../models/product.model';
import { ApiError } from '../../models/api-error.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

type ProductConfirmAction =
  | { type: 'delete'; product: Product }
  | { type: 'toggleActive'; product: Product; nextActive: boolean };

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CurrencyPipe,
    FormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(NotificationService);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  searchQuery = '';
  statusFilter = '';
  sortField = 'productName';
  sortDirection: 'asc' | 'desc' = 'asc';

  readonly pendingAction = signal<ProductConfirmAction | null>(null);
  readonly actionBusy = signal(false);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.productService
      .getAll({
        q: this.searchQuery,
        status: this.statusFilter,
        sort: this.sortField,
        direction: this.sortDirection,
      })
      .subscribe({
        next: (rows) => {
          this.products.set(rows);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.errorMessage.set(err instanceof ApiError ? err.message : 'Failed to load products.');
          this.loading.set(false);
        },
      });
  }

  applyFilters(): void {
    this.loadProducts();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.sortField = 'productName';
    this.sortDirection = 'asc';
    this.loadProducts();
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.loadProducts();
  }

  sortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'bi-arrow-down-up text-muted opacity-50';
    }
    return this.sortDirection === 'asc' ? 'bi-sort-alpha-down text-primary' : 'bi-sort-alpha-up text-primary';
  }

  requestDelete(product: Product): void {
    this.pendingAction.set({ type: 'delete', product });
  }

  requestToggleActive(product: Product): void {
    this.pendingAction.set({ type: 'toggleActive', product, nextActive: !product.active });
  }

  cancelConfirm(): void {
    if (!this.actionBusy()) {
      this.pendingAction.set(null);
    }
  }

  confirmDialogTitle(): string {
    const action = this.pendingAction();
    if (!action) return '';
    if (action.type === 'delete') return 'Delete Product';
    return action.nextActive ? 'Activate Product' : 'Deactivate Product';
  }

  confirmDialogMessage(): string {
    const action = this.pendingAction();
    if (!action) return '';
    if (action.type === 'delete') {
      return `Permanently delete product "${action.product.productName}" (${action.product.sku})? Products referenced by requisitions cannot be deleted.`;
    }
    const verb = action.nextActive ? 'mark as active' : 'mark as inactive';
    return `Are you sure you want to ${verb} "${action.product.productName}"?`;
  }

  executeConfirmedAction(): void {
    const action = this.pendingAction();
    if (!action) return;

    this.actionBusy.set(true);
    if (action.type === 'delete') {
      this.productService.delete(action.product.id).subscribe({
        next: () => {
          this.notifications.success(`Product "${action.product.productName}" deleted.`);
          this.actionBusy.set(false);
          this.pendingAction.set(null);
          this.loadProducts();
        },
        error: (err: unknown) => {
          this.notifications.error(err instanceof ApiError ? err.message : 'Unable to delete product.');
          this.actionBusy.set(false);
          this.pendingAction.set(null);
        },
      });
    } else {
      const p = action.product;
      this.productService
        .update(p.id, {
          sku: p.sku,
          productName: p.productName,
          description: p.description,
          unit: p.unit,
          standardPrice: p.standardPrice,
          active: action.nextActive,
        })
        .subscribe({
          next: (updated) => {
            this.notifications.success(
              `Product "${updated.productName}" marked as ${updated.active ? 'ACTIVE' : 'INACTIVE'}.`
            );
            this.actionBusy.set(false);
            this.pendingAction.set(null);
            this.loadProducts();
          },
          error: (err: unknown) => {
            this.notifications.error(
              err instanceof ApiError ? err.message : 'Unable to update product status.'
            );
            this.actionBusy.set(false);
            this.pendingAction.set(null);
          },
        });
    }
  }
}
