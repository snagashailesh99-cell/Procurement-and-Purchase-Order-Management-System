import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  private readonly _toasts = signal<ToastMessage[]>([]);
  readonly toasts = this._toasts.asReadonly();

  success(message: string, title = 'Success'): void {
    this.show('success', title, message);
  }

  error(message: string, title = 'Error'): void {
    this.show('error', title, message, 6500);
  }

  warning(message: string, title = 'Warning'): void {
    this.show('warning', title, message, 5500);
  }

  info(message: string, title = 'Info'): void {
    this.show('info', title, message);
  }

  dismiss(id: number): void {
    this._toasts.update((items) => items.filter((item) => item.id !== id));
  }

  private show(type: ToastType, title: string, message: string, durationMs = 4500): void {
    const id = this.nextId++;
    this._toasts.update((items) => [...items, { id, type, title, message }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }
}
