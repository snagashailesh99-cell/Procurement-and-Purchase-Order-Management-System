import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-banner',
  standalone: true,
  template: `
    @if (message()) {
      <div
        class="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4"
        role="alert"
      >
        <div class="d-flex align-items-start gap-2">
          <i class="bi bi-exclamation-triangle-fill mt-1"></i>
          <div>
            <div class="fw-semibold">{{ title() }}</div>
            <div class="small">{{ message() }}</div>
          </div>
        </div>
        @if (showRetry()) {
          <button
            type="button"
            class="btn btn-sm btn-outline-danger flex-shrink-0"
            (click)="retry.emit()"
          >
            <i class="bi bi-arrow-clockwise me-1"></i>Retry
          </button>
        }
      </div>
    }
  `,
})
export class ErrorBannerComponent {
  readonly title = input<string>('Unable to complete request');
  readonly message = input<string | null>(null);
  readonly showRetry = input<boolean>(false);
  readonly retry = output<void>();
}
