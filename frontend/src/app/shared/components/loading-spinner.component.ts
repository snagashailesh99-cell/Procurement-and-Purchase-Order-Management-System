import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div
      class="d-flex flex-column align-items-center justify-content-center py-5 text-secondary"
      role="status"
      aria-live="polite"
    >
      <div class="spinner-border text-primary mb-2" style="width: 2rem; height: 2rem;" aria-hidden="true"></div>
      <span class="small">{{ message() }}</span>
    </div>
  `,
})
export class LoadingSpinnerComponent {
  readonly message = input<string>('Loading data...');
}
