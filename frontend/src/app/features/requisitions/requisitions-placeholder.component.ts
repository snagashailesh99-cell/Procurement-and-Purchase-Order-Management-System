import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-requisitions-placeholder',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent],
  template: `
    <app-page-header
      title="Purchase Requisitions"
      subtitle="Assigned to Member 2 — Transaction Workflow Module"
    >
      <a routerLink="/dashboard" class="btn btn-outline-secondary btn-sm">Back to Dashboard</a>
    </app-page-header>

    <div class="pm-card">
      <div class="pm-card-body py-5 text-center">
        <i class="bi bi-file-earmark-text fs-1 text-secondary d-block mb-2"></i>
        <h2 class="h6 fw-semibold">Purchase Requisitions Module (Member 2)</h2>
        <p class="text-secondary small mx-auto mb-3" style="max-width: 520px;">
          This route is reserved for Member 2 to implement Requisition listing, creation, editing,
          and status transitions (<code>DRAFT &rarr; SUBMITTED &rarr; APPROVED / REJECTED / CANCELLED</code>)
          using <code>/api/requisitions</code>.
        </p>
        <div class="small text-muted">
          Models ready in <code>src/app/models/requisition.model.ts</code>
        </div>
      </div>
    </div>
  `,
})
export class RequisitionsPlaceholderComponent {}
