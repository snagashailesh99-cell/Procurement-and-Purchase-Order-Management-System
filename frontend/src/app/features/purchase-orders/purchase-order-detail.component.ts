import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PurchaseOrder, PurchaseOrderStatus } from '../../models/purchase-order.model';
import { ApiError } from '../../models/api-error.model';
import { PurchaseOrderService } from '../../services/purchase-order.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './purchase-order-detail.component.html',
})
export class PurchaseOrderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(PurchaseOrderService);
  private readonly notifications = inject(NotificationService);
  readonly order = signal<PurchaseOrder | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pendingStatus = signal<PurchaseOrderStatus | null>(null);
  readonly actionBusy = signal(false);
  ngOnInit(): void { this.load(); }
  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) { this.errorMessage.set('Invalid purchase order ID.'); this.loading.set(false); return; }
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => { this.order.set(row); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load purchase order.'); this.loading.set(false); },
    });
  }
  availableStatuses(row: PurchaseOrder): PurchaseOrderStatus[] {
    if (row.status === 'DRAFT') return ['APPROVED','CANCELLED'];
    if (row.status === 'APPROVED') return ['ISSUED','CANCELLED'];
    if (row.status === 'ISSUED') return ['PARTIALLY_RECEIVED','RECEIVED','CANCELLED'];
    if (row.status === 'PARTIALLY_RECEIVED') return ['RECEIVED'];
    return [];
  }
  requestStatus(status: PurchaseOrderStatus): void { this.pendingStatus.set(status); }
  cancelConfirm(): void { if (!this.actionBusy()) this.pendingStatus.set(null); }
  confirmTitle(): string { return 'Update Purchase Order Status'; }
  confirmMessage(): string { const row = this.order(); return row ? `Change purchase order "${row.poNumber}" to ${this.pendingStatus()}?` : ''; }
  executeConfirmed(): void {
    const row = this.order(); if (!row) return;
    this.actionBusy.set(true);
    this.service.updateStatus(row.id, this.pendingStatus() as string).subscribe({
      next: () => { this.notifications.success('Purchase order status updated.'); this.actionBusy.set(false); this.pendingStatus.set(null); this.load(); },
      error: (err: unknown) => { this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update purchase order.'); this.actionBusy.set(false); this.pendingStatus.set(null); },
    });
  }
}
