import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorNotificationService } from '../../../core/services/error-notification.service';

@Component({
  selector: 'app-error-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (errorService.error(); as err) {
      <div class="error-toast" role="alert">
        <span class="error-toast__message">{{ err.message }}</span>
        <button class="error-toast__close" (click)="errorService.clear()" aria-label="Cerrar">&#x2715;</button>
      </div>
    }
  `,
  styles: [`
    .error-toast {
      position: fixed;
      top: 1rem;
      right: 1rem;
      background: #d32f2f;
      color: #fff;
      padding: 0.75rem 1.25rem;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 1rem;
      z-index: 9999;
      max-width: 400px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideIn 0.2s ease;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .error-toast__message { flex: 1; font-size: 0.9rem; }
    .error-toast__close {
      background: none;
      border: none;
      color: #fff;
      cursor: pointer;
      font-size: 1rem;
      padding: 0;
      line-height: 1;
    }
  `],
})
export class ErrorToastComponent {
  readonly errorService = inject(ErrorNotificationService);
}
