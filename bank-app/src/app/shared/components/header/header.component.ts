import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="header">
      <div class="header__content">
        <span class="header__icon" aria-hidden="true">&#128178;</span>
        <span class="header__title">BANCO</span>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: #fff;
      border-bottom: 1px solid #e0e0e0;
      padding: 1rem 2rem;
    }
    .header__content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .header__icon {
      font-size: 1.4rem;
      color: #1a237e;
    }
    .header__title {
      font-size: 1.3rem;
      font-weight: 700;
      color: #1a237e;
      letter-spacing: 0.05em;
    }
  `],
})
export class HeaderComponent {}
