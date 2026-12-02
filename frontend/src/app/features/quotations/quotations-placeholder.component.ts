import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-quotations-placeholder',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent],
  template: `
    <app-page-header
      title="Quotations"
      subtitle="Assigned to Member 2 — Supplier Quotation &amp; Comparison Module"
    >
      <a routerLink="/dashboard" class="btn btn-outline-secondary btn-sm">Back to Dashboard</a>
    </app-page-header>

    <div class="pm-card">
      <div class="pm-card-body py-5 text-center">
        <i class="bi bi-receipt fs-1 text-secondary d-block mb-2"></i>
        <h2 class="h6 fw-semibold">Quotations Module (Member 2)</h2>
        <p class="text-secondary small mx-auto mb-3" style="max-width: 520px;">
          This route is reserved for Member 2 to implement Quotation submission, requisition-based
          comparison (<code>/api/quotations/compare/{{ '{' }}requisitionId{{ '}' }}</code>), and accept/reject
          decisions using <code>/api/quotations</code>.
        </p>
        <div class="small text-muted">
          Models ready in <code>src/app/models/quotation.model.ts</code>
        </div>
      </div>
    </div>
  `,
})
export class QuotationsPlaceholderComponent {}
