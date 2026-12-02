import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="text-center py-5 px-3">
      <div class="mb-2 text-secondary fs-2">
        <i class="bi" [class]="icon()"></i>
      </div>
      <h2 class="h6 fw-semibold text-dark mb-1">{{ title() }}</h2>
      <p class="text-secondary small mb-3 mx-auto" style="max-width: 420px;">
        {{ message() }}
      </p>
      <ng-content></ng-content>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input<string>('bi-inbox');
  readonly title = input<string>('No records found');
  readonly message = input<string>('There are no items matching your current criteria.');
}
