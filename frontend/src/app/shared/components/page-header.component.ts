import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="h4 fw-semibold mb-1 text-dark">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="text-secondary mb-0 small">{{ subtitle() }}</p>
        }
      </div>
      <div class="d-flex flex-wrap align-items-center gap-2">
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
