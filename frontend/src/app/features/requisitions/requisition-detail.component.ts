import { Component, OnInit, inject, signal } from '@angular/core';
import { map } from 'rxjs';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Requisition, RequisitionStatus } from '../../models/requisition.model';
import { ApiError } from '../../models/api-error.model';
import { RequisitionService } from '../../services/requisition.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './requisition-detail.component.html',
})
export class RequisitionDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RequisitionService);
  private readonly notifications = inject(NotificationService);
  readonly requisition = signal<Requisition | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pendingStatus = signal<RequisitionStatus | null>(null);
  readonly confirmDelete = signal(false);
  readonly actionBusy = signal(false);

  ngOnInit(): void { this.load(); }
  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) { this.errorMessage.set('Invalid requisition ID.'); this.loading.set(false); return; }
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => { this.requisition.set(row); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load requisition.'); this.loading.set(false); },
    });
  }
  canEdit(row: Requisition): boolean { return row.status === 'DRAFT'; }
  canDelete(row: Requisition): boolean { return row.status === 'DRAFT'; }
  availableStatuses(row: Requisition): RequisitionStatus[] {
    if (row.status === 'DRAFT') return ['SUBMITTED', 'CANCELLED'];
    if (row.status === 'SUBMITTED') return ['APPROVED', 'REJECTED', 'CANCELLED'];
    if (row.status === 'APPROVED') return ['CANCELLED'];
    return [];
  }
  requestStatus(status: RequisitionStatus): void { this.pendingStatus.set(status); this.confirmDelete.set(false); }
  requestDelete(): void { this.confirmDelete.set(true); this.pendingStatus.set(null); }
  cancelConfirm(): void { if (!this.actionBusy()) { this.pendingStatus.set(null); this.confirmDelete.set(false); } }
  confirmTitle(): string { return this.confirmDelete() ? 'Delete Requisition' : 'Change Requisition Status'; }
  confirmMessage(): string {
    const row = this.requisition();
    if (!row) return '';
    return this.confirmDelete() ? `Permanently delete draft requisition "${row.requestNumber}"?` : `Change requisition "${row.requestNumber}" to ${this.pendingStatus()}?`;
  }
  executeConfirmed(): void {
    const row = this.requisition();
    if (!row) return;
    this.actionBusy.set(true);
    const deleting = this.confirmDelete();
    const request$ = deleting
      ? this.service.delete(row.id).pipe(map(() => undefined))
      : this.service.updateStatus(row.id, this.pendingStatus() as string).pipe(map(() => undefined));
    request$.subscribe({
      next: () => {
        this.actionBusy.set(false); this.pendingStatus.set(null); this.confirmDelete.set(false);
        if (deleting) {
          this.notifications.success('Requisition deleted.');
          void this.router.navigate(['/requisitions']);
        } else {
          this.notifications.success('Requisition status updated.');
          this.load();
        }
      },
      error: (err: unknown) => { this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update requisition.'); this.actionBusy.set(false); this.pendingStatus.set(null); this.confirmDelete.set(false); },
    });
  }
}
