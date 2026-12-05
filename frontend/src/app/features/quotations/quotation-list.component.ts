import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Quotation, QuotationStatus } from '../../models/quotation.model';
import { Requisition } from '../../models/requisition.model';
import { ApiError } from '../../models/api-error.model';
import { QuotationService } from '../../services/quotation.service';
import { RequisitionService } from '../../services/requisition.service';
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
  templateUrl: './quotation-list.component.html',
})
export class QuotationListComponent implements OnInit {
  private readonly service = inject(QuotationService);
  private readonly requisitionService = inject(RequisitionService);
  private readonly notifications = inject(NotificationService);
  readonly rows = signal<Quotation[]>([]);
  readonly approvedRequisitions = signal<Requisition[]>([]);
  readonly comparison = signal<Quotation[] | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pending = signal<{ quotation: Quotation; action: 'accept' | 'reject' } | null>(null);
  readonly actionBusy = signal(false);
  searchQuery = '';
  statusFilter = '';
  sortField = 'quotationDate';
  sortDirection: 'asc' | 'desc' = 'desc';
  comparisonRequisitionId = 0;

  ngOnInit(): void {
    this.load();
    this.requisitionService.getAll({ status: 'APPROVED' }).subscribe({
      next: (rows) => this.approvedRequisitions.set(rows),
    });
  }
  load(): void {
    this.loading.set(true); this.errorMessage.set(null);
    this.service.getAll({ q: this.searchQuery, status: this.statusFilter, sort: this.sortField, direction: this.sortDirection }).subscribe({
      next: (rows) => { this.rows.set(rows); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Failed to load quotations.'); this.loading.set(false); },
    });
  }
  applyFilters(): void { this.load(); }
  resetFilters(): void { this.searchQuery = ''; this.statusFilter = ''; this.sortField = 'quotationDate'; this.sortDirection = 'desc'; this.comparison.set(null); this.load(); }
  toggleSort(field: string): void {
    if (this.sortField === field) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortField = field; this.sortDirection = 'asc'; }
    this.load();
  }
  sortIcon(field: string): string { return this.sortField !== field ? 'bi-arrow-down-up text-muted opacity-50' : this.sortDirection === 'asc' ? 'bi-sort-alpha-down text-primary' : 'bi-sort-alpha-up text-primary'; }
  compare(): void {
    if (!this.comparisonRequisitionId) return;
    this.service.compare(this.comparisonRequisitionId).subscribe({
      next: (rows) => this.comparison.set(rows),
      error: (err: unknown) => this.notifications.error(err instanceof ApiError ? err.message : 'Unable to compare quotations.'),
    });
  }
  requestDecision(row: Quotation, action: 'accept' | 'reject'): void { this.pending.set({ quotation: row, action }); }
  cancelConfirm(): void { if (!this.actionBusy()) this.pending.set(null); }
  confirmTitle(): string { return this.pending()?.action === 'accept' ? 'Accept Quotation' : 'Reject Quotation'; }
  confirmMessage(): string { const action = this.pending(); return action ? `${action.action === 'accept' ? 'Accept' : 'Reject'} quotation "${action.quotation.quotationNumber}"?` : ''; }
  executeConfirmed(): void {
    const pending = this.pending();
    if (!pending) return;
    this.actionBusy.set(true);
    this.service.decide(pending.quotation.id, pending.action).subscribe({
      next: () => { this.notifications.success(`Quotation ${pending.action === 'accept' ? 'accepted' : 'rejected'}.`); this.actionBusy.set(false); this.pending.set(null); this.load(); if (this.comparisonRequisitionId) this.compare(); },
      error: (err: unknown) => { this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update quotation.'); this.actionBusy.set(false); this.pending.set(null); },
    });
  }
  canEdit(row: Quotation): boolean { return row.status === 'PENDING'; }
  canDelete(row: Quotation): boolean { return row.status === 'PENDING'; }
}
