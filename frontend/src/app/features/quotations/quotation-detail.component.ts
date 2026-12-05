import { Component, OnInit, inject, signal } from '@angular/core';
import { map } from 'rxjs';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Quotation } from '../../models/quotation.model';
import { ApiError } from '../../models/api-error.model';
import { QuotationService } from '../../services/quotation.service';
import { NotificationService } from '../../services/notification.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink, PageHeaderComponent, LoadingSpinnerComponent, ErrorBannerComponent, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './quotation-detail.component.html',
})
export class QuotationDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(QuotationService);
  private readonly notifications = inject(NotificationService);
  readonly quotation = signal<Quotation | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly pendingDecision = signal<'accept' | 'reject' | null>(null);
  readonly confirmDelete = signal(false);
  readonly actionBusy = signal(false);
  ngOnInit(): void { this.load(); }
  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) { this.errorMessage.set('Invalid quotation ID.'); this.loading.set(false); return; }
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (row) => { this.quotation.set(row); this.loading.set(false); },
      error: (err: unknown) => { this.errorMessage.set(err instanceof ApiError ? err.message : 'Unable to load quotation.'); this.loading.set(false); },
    });
  }
  requestDecision(action: 'accept' | 'reject'): void { this.pendingDecision.set(action); this.confirmDelete.set(false); }
  requestDelete(): void { this.confirmDelete.set(true); this.pendingDecision.set(null); }
  cancelConfirm(): void { if (!this.actionBusy()) { this.pendingDecision.set(null); this.confirmDelete.set(false); } }
  confirmTitle(): string { return this.confirmDelete() ? 'Delete Quotation' : this.pendingDecision() === 'accept' ? 'Accept Quotation' : 'Reject Quotation'; }
  confirmMessage(): string {
    const row = this.quotation();
    if (!row) return '';
    if (this.confirmDelete()) return `Permanently delete pending quotation "${row.quotationNumber}"?`;
    return `${this.pendingDecision() === 'accept' ? 'Accept' : 'Reject'} quotation "${row.quotationNumber}"?`;
  }
  executeConfirmed(): void {
    const row = this.quotation();
    if (!row) return;
    this.actionBusy.set(true);
    const deleting = this.confirmDelete();
    const request$ = deleting
      ? this.service.delete(row.id).pipe(map(() => undefined))
      : this.service.decide(row.id, this.pendingDecision() as 'accept' | 'reject').pipe(map(() => undefined));
    request$.subscribe({
      next: () => {
        this.actionBusy.set(false); this.pendingDecision.set(null); this.confirmDelete.set(false);
        this.notifications.success(deleting ? 'Quotation deleted.' : 'Quotation decision saved.');
        if (deleting) void this.router.navigate(['/quotations']); else this.load();
      },
      error: (err: unknown) => { this.notifications.error(err instanceof ApiError ? err.message : 'Unable to update quotation.'); this.actionBusy.set(false); this.pendingDecision.set(null); this.confirmDelete.set(false); },
    });
  }
}
