import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupplierService } from '../../services/supplier.service';
import { NotificationService } from '../../services/notification.service';
import { Supplier, SupplierStatus } from '../../models/supplier.model';
import { ApiError } from '../../models/api-error.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

type SupplierConfirmAction =
  | { type: 'delete'; supplier: Supplier }
  | { type: 'status'; supplier: Supplier; nextStatus: SupplierStatus };

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './supplier-list.component.html',
})
export class SupplierListComponent implements OnInit {
  private readonly supplierService = inject(SupplierService);
  private readonly notifications = inject(NotificationService);

  readonly suppliers = signal<Supplier[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  searchQuery = '';
  statusFilter = '';
  sortField = 'companyName';
  sortDirection: 'asc' | 'desc' = 'asc';

  readonly pendingAction = signal<SupplierConfirmAction | null>(null);
  readonly actionBusy = signal(false);

  ngOnInit(): void {
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.supplierService
      .getAll({
        q: this.searchQuery,
        status: this.statusFilter,
        sort: this.sortField,
        direction: this.sortDirection,
      })
      .subscribe({
        next: (rows) => {
          this.suppliers.set(rows);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.errorMessage.set(err instanceof ApiError ? err.message : 'Failed to load suppliers.');
          this.loading.set(false);
        },
      });
  }

  applyFilters(): void {
    this.loadSuppliers();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.sortField = 'companyName';
    this.sortDirection = 'asc';
    this.loadSuppliers();
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.loadSuppliers();
  }

  sortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'bi-arrow-down-up text-muted opacity-50';
    }
    return this.sortDirection === 'asc' ? 'bi-sort-alpha-down text-primary' : 'bi-sort-alpha-up text-primary';
  }

  requestDelete(supplier: Supplier): void {
    this.pendingAction.set({ type: 'delete', supplier });
  }

  requestStatusToggle(supplier: Supplier): void {
    const nextStatus: SupplierStatus = supplier.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.pendingAction.set({ type: 'status', supplier, nextStatus });
  }

  cancelConfirm(): void {
    if (!this.actionBusy()) {
      this.pendingAction.set(null);
    }
  }

  confirmDialogTitle(): string {
    const action = this.pendingAction();
    if (!action) return '';
    if (action.type === 'delete') return 'Delete Supplier';
    return action.nextStatus === 'INACTIVE' ? 'Deactivate Supplier' : 'Activate Supplier';
  }

  confirmDialogMessage(): string {
    const action = this.pendingAction();
    if (!action) return '';
    if (action.type === 'delete') {
      return `Permanently delete supplier "${action.supplier.companyName}" (${action.supplier.supplierCode})? Suppliers referenced by quotations or purchase orders cannot be deleted.`;
    }
    const verb = action.nextStatus === 'INACTIVE' ? 'deactivate' : 'activate';
    return `Are you sure you want to ${verb} "${action.supplier.companyName}"?`;
  }

  executeConfirmedAction(): void {
    const action = this.pendingAction();
    if (!action) return;

    this.actionBusy.set(true);
    if (action.type === 'delete') {
      this.supplierService.delete(action.supplier.id).subscribe({
        next: () => {
          this.notifications.success(`Supplier "${action.supplier.companyName}" deleted.`);
          this.actionBusy.set(false);
          this.pendingAction.set(null);
          this.loadSuppliers();
        },
        error: (err: unknown) => {
          const msg = err instanceof ApiError ? err.message : 'Unable to delete supplier.';
          this.notifications.error(msg);
          this.actionBusy.set(false);
          this.pendingAction.set(null);
        },
      });
    } else {
      this.supplierService.updateStatus(action.supplier.id, action.nextStatus).subscribe({
        next: (updated) => {
          this.notifications.success(
            `Supplier "${updated.companyName}" marked as ${updated.status}.`
          );
          this.actionBusy.set(false);
          this.pendingAction.set(null);
          this.loadSuppliers();
        },
        error: (err: unknown) => {
          const msg = err instanceof ApiError ? err.message : 'Unable to update supplier status.';
          this.notifications.error(msg);
          this.actionBusy.set(false);
          this.pendingAction.set(null);
        },
      });
    }
  }
}
