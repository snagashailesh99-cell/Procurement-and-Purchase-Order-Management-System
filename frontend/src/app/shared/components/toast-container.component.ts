import { Component, inject } from '@angular/core';
import { NotificationService, ToastType } from '../../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      class="toast-container position-fixed top-0 end-0 p-3"
      style="z-index: 1080; max-width: 400px;"
      aria-live="polite"
      aria-atomic="true"
    >
      @for (toast of notifications.toasts(); track toast.id) {
        <div
          class="toast show border-0 shadow mb-2"
          role="alert"
          [class]="toastBorderClass(toast.type)"
        >
          <div class="toast-header border-0 py-2">
            <i class="bi me-2" [class]="toastIconClass(toast.type)"></i>
            <strong class="me-auto small">{{ toast.title }}</strong>
            <button
              type="button"
              class="btn-close"
              aria-label="Close notification"
              (click)="notifications.dismiss(toast.id)"
            ></button>
          </div>
          <div class="toast-body pt-0 pb-2 small text-dark">
            {{ toast.message }}
          </div>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly notifications = inject(NotificationService);

  toastBorderClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'border-start border-4 border-success bg-white';
      case 'error':
        return 'border-start border-4 border-danger bg-white';
      case 'warning':
        return 'border-start border-4 border-warning bg-white';
      default:
        return 'border-start border-4 border-primary bg-white';
    }
  }

  toastIconClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill text-success';
      case 'error':
        return 'bi-x-circle-fill text-danger';
      case 'warning':
        return 'bi-exclamation-triangle-fill text-warning';
      default:
        return 'bi-info-circle-fill text-primary';
    }
  }
}
