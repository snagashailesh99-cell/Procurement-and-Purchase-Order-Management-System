import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../models/dashboard.model';
import { ApiError } from '../../models/api-error.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { ErrorBannerComponent } from '../../shared/components/error-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

interface StatusBarItem {
  label: string;
  status: string;
  count: number;
  percent: number;
  colorClass: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly summary = signal<DashboardSummary | null>(null);

  readonly requisitionBars = computed<StatusBarItem[]>(() => {
    const data = this.summary();
    if (!data) return [];
    const total = data.requisitions.total || 0;
    const byStatus = data.requisitions.byStatus;
    const items: Array<{ label: string; status: string; count: number; colorClass: string }> = [
      { label: 'Draft', status: 'DRAFT', count: byStatus.DRAFT ?? 0, colorClass: 'bg-secondary' },
      { label: 'Submitted', status: 'SUBMITTED', count: byStatus.SUBMITTED ?? 0, colorClass: 'bg-warning' },
      { label: 'Approved', status: 'APPROVED', count: byStatus.APPROVED ?? 0, colorClass: 'bg-success' },
      { label: 'Rejected', status: 'REJECTED', count: byStatus.REJECTED ?? 0, colorClass: 'bg-danger' },
      { label: 'Cancelled', status: 'CANCELLED', count: byStatus.CANCELLED ?? 0, colorClass: 'bg-dark' },
    ];
    return items.map((item) => ({
      ...item,
      percent: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  });

  readonly orderBars = computed<StatusBarItem[]>(() => {
    const data = this.summary();
    if (!data) return [];
    const total = data.purchaseOrders.total || 0;
    const byStatus = data.purchaseOrders.byStatus;
    const items: Array<{ label: string; status: string; count: number; colorClass: string }> = [
      { label: 'Draft', status: 'DRAFT', count: byStatus.DRAFT ?? 0, colorClass: 'bg-secondary' },
      { label: 'Approved', status: 'APPROVED', count: byStatus.APPROVED ?? 0, colorClass: 'bg-info' },
      { label: 'Issued', status: 'ISSUED', count: byStatus.ISSUED ?? 0, colorClass: 'bg-primary' },
      {
        label: 'Partially Received',
        status: 'PARTIALLY_RECEIVED',
        count: byStatus.PARTIALLY_RECEIVED ?? 0,
        colorClass: 'bg-warning',
      },
      { label: 'Received', status: 'RECEIVED', count: byStatus.RECEIVED ?? 0, colorClass: 'bg-success' },
      { label: 'Cancelled', status: 'CANCELLED', count: byStatus.CANCELLED ?? 0, colorClass: 'bg-danger' },
    ];
    return items.map((item) => ({
      ...item,
      percent: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(
          err instanceof ApiError ? err.message : 'Failed to load dashboard summary.'
        );
        this.loading.set(false);
      },
    });
  }
}
