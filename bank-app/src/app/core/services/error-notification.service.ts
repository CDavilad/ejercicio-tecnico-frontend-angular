import { Injectable, signal } from '@angular/core';

export interface ErrorNotification {
  message: string;
  id: number;
}

@Injectable({ providedIn: 'root' })
export class ErrorNotificationService {
  readonly error = signal<ErrorNotification | null>(null);
  private counter = 0;

  notify(message: string): void {
    this.error.set({ message, id: ++this.counter });
    setTimeout(() => this.error.set(null), 5000);
  }

  clear(): void {
    this.error.set(null);
  }
}
