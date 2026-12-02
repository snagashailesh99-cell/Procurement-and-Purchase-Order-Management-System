import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="pm-badge" [class]="badgeClass()">
      {{ formattedLabel() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  readonly badgeClass = computed(() => {
    const normalized = (this.status() || '').toLowerCase();
    return `pm-badge-${normalized}`;
  });

  readonly formattedLabel = computed(() => {
    return (this.status() || '').replace(/_/g, ' ');
  });
}
