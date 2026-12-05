import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Requisition, RequisitionStatus } from '../../models/requisition.model';
import { ApiError } from '../../models/api-error.model';
import { RequisitionService } from '../../services/requisition.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

type RequisitionAction = { type: 'delete' | 'status'; requisition: Requisition; status?: RequisitionStatus };

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent, EmptyStateComponent, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './requisition-list.component.html',
})
export class RequisitionListComponent implements OnInit {
  private readonly service = inject(RequisitionService);
  private readonly notifications = inject(NotificationService);
  readonly rows = signal<Requisition[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pendingAction = signal<RequisitionAction | null>(null);
  readonly actionBusy = signal(false);
  searchQuery = '';
  statusFilter = '';
  sortField = 'requestDate';
  sortDirection: 'asc' | 'desc' = 'desc';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.getAll({ q: this.searchQuery, status: this.statusFilter, sort: this.sortField, direction: this.sortDirection }).subscribe({
      next: (rows) => { this.rows.set(rows); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Failed to load requisitions.'); this.loading.set(false); },
    });
  }
  applyFilters(): void { this.load(); }
  resetFilters(): void { this.searchQuery = ''; this.statusFilter = ''; this.sortField = 'requestDate'; this.sortDirection = 'desc'; this.load(); }
  toggleSort(field: string): void {
    if (this.sortField === field) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortField = field; this.sortDirection = 'asc'; }
    this.load();
  }
  sortIcon(field: string): string {
    if (this.sortField !== field) return 'bi-arrow-down-up text-muted opacity-50';
    return this.sortDirection === 'asc' ? 'bi-sort-alpha-down text-primary' : 'bi-sort-alpha-up text-primary';
  }
  canEdit(row: Requisition): boolean { return row.status === 'DRAFT'; }
  canSubmit(row: Requisition): boolean { return row.status === 'DRAFT'; }
  canCancel(row: Requisition): boolean { return ['DRAFT', 'SUBMITTED', 'APPROVED'].includes(row.status); }
  canDelete(row: Requisition): boolean { return row.status === 'DRAFT'; }
  requestStatus(row: Requisition, status: RequisitionStatus): void { this.pendingAction.set({ type: 'status', requisition: row, status }); }
  requestDelete(row: Requisition): void { this.pendingAction.set({ type: 'delete', requisition: row }); }
  cancelConfirm(): void { if (!this.actionBusy()) this.pendingAction.set(null); }
  confirmTitle(): string { return this.pendingAction()?.type === 'delete' ? 'Delete Requisition' : 'Update Requisition Status'; }
  confirmMessage(): string {
    const action = this.pendingAction();
    if (!action) return '';
    return action.type === 'delete'
      ? `Permanently delete requisition "${action.requisition.requestNumber}"?`
      : `Change requisition "${action.requisition.requestNumber}" to ${action.status}?`;
  }
  executeConfirmed(): void {
    const action = this.pendingAction();
    if (!action) return;
    this.actionBusy.set(true);
    const request$ = action.type === 'delete'
      ? this.service.delete(action.requisition.id).pipe(map(() => undefined))
      : this.service.updateStatus(action.requisition.id, action.status as string).pipe(map(() => undefined));
    request$.subscribe({
      next: () => {
        this.notifications.success(action.type === 'delete' ? 'Requisition deleted.' : `Requisition status changed to ${action.status}.`);
        this.actionBusy.set(false); this.pendingAction.set(null); this.load();
      },
      error: (err: unknown) => {
        this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update requisition.');
        this.actionBusy.set(false); this.pendingAction.set(null);
      },
    });
  }
}
