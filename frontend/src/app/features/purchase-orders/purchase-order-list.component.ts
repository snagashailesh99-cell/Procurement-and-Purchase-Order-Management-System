import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PurchaseOrder, PurchaseOrderStatus } from '../../models/purchase-order.model';
import { ApiError } from '../../models/api-error.model';
import { PurchaseOrderService } from '../../services/purchase-order.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  standalone: true,
  imports: [FormsModule, CurrencyPipe, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent, EmptyStateComponent, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './purchase-order-list.component.html',
})
export class PurchaseOrderListComponent implements OnInit {
  private readonly service = inject(PurchaseOrderService);
  private readonly notifications = inject(NotificationService);
  readonly rows = signal<PurchaseOrder[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pendingAction = signal<{ order: PurchaseOrder; status: PurchaseOrderStatus } | null>(null);
  readonly actionBusy = signal(false);
  searchQuery = ''; statusFilter = ''; sortField = 'orderDate'; sortDirection: 'asc' | 'desc' = 'desc';
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true); this.errorMessage.set(null);
    this.service.getAll({ q: this.searchQuery, status: this.statusFilter, sort: this.sortField, direction: this.sortDirection }).subscribe({
      next: (rows) => { this.rows.set(rows); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Failed to load purchase orders.'); this.loading.set(false); },
    });
  }
  applyFilters(): void { this.load(); }
  resetFilters(): void { this.searchQuery = ''; this.statusFilter = ''; this.sortField = 'orderDate'; this.sortDirection = 'desc'; this.load(); }
  toggleSort(field: string): void { if (this.sortField === field) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc'; else { this.sortField = field; this.sortDirection = 'asc'; } this.load(); }
  sortIcon(field: string): string { return this.sortField !== field ? 'bi-arrow-down-up text-muted opacity-50' : this.sortDirection === 'asc' ? 'bi-sort-alpha-down text-primary' : 'bi-sort-alpha-up text-primary'; }
  canEdit(row: PurchaseOrder): boolean { return row.status === 'DRAFT'; }
  canCancel(row: PurchaseOrder): boolean { return ['DRAFT','APPROVED','ISSUED'].includes(row.status); }
  requestStatus(row: PurchaseOrder, status: PurchaseOrderStatus): void { this.pendingAction.set({ order: row, status }); }
  cancelConfirm(): void { if (!this.actionBusy()) this.pendingAction.set(null); }
  confirmTitle(): string { return 'Update Purchase Order Status'; }
  confirmMessage(): string { const action = this.pendingAction(); return action ? `Change purchase order "${action.order.poNumber}" to ${action.status}?` : ''; }
  executeConfirmed(): void {
    const action = this.pendingAction(); if (!action) return;
    this.actionBusy.set(true);
    this.service.updateStatus(action.order.id, action.status).subscribe({
      next: () => { this.notifications.success(`Purchase order status changed to ${action.status}.`); this.actionBusy.set(false); this.pendingAction.set(null); this.load(); },
      error: (err: unknown) => { this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update purchase order.'); this.actionBusy.set(false); this.pendingAction.set(null); },
    });
  }
}
