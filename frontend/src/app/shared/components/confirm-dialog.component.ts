import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div
        class="modal fade show d-block"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'confirm-dialog-title'"
        style="background-color: rgba(15, 23, 42, 0.55);"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header border-bottom">
              <h2 id="confirm-dialog-title" class="modal-title h6 fw-semibold mb-0">
                {{ title() }}
              </h2>
              <button
                type="button"
                class="btn-close"
                aria-label="Close"
                [disabled]="busy()"
                (click)="cancelled.emit()"
              ></button>
            </div>
            <div class="modal-body">
              <p class="mb-0 text-secondary">{{ message() }}</p>
            </div>
            <div class="modal-footer border-top bg-light">
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm"
                [disabled]="busy()"
                (click)="cancelled.emit()"
              >
                {{ cancelLabel() }}
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [class]="confirmVariant() === 'danger' ? 'btn-danger' : 'btn-pm-primary'"
                [disabled]="busy()"
                (click)="confirmed.emit()"
              >
                @if (busy()) {
                  <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                }
                {{ confirmLabel() }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string>('Confirm Action');
  readonly message = input<string>('Are you sure you want to proceed?');
  readonly confirmLabel = input<string>('Confirm');
  readonly cancelLabel = input<string>('Cancel');
  readonly confirmVariant = input<'primary' | 'danger'>('danger');
  readonly busy = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
