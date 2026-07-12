import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, MatIconModule, TranslocoModule],
  template: `
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-brand">
          <mat-icon>shopping_bag</mat-icon>
          <span>ShopApp</span>
          <p>{{ 'footer.tagline' | transloco }}</p>
        </div>
        <div class="footer-links">
          <h4>{{ 'footer.shopHeading' | transloco }}</h4>
          <a routerLink="/products">{{ 'footer.allProducts' | transloco }}</a>
          <a routerLink="/products?isFeatured=true">{{ 'footer.featured' | transloco }}</a>
        </div>
        <div class="footer-links">
          <h4>{{ 'footer.accountHeading' | transloco }}</h4>
          <a routerLink="/auth/login">{{ 'footer.login' | transloco }}</a>
          <a routerLink="/auth/register">{{ 'footer.register' | transloco }}</a>
          <a routerLink="/orders">{{ 'footer.myOrders' | transloco }}</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; {{ year }} ShopApp. {{ 'footer.rights' | transloco }}</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer { background: var(--surface); color: var(--text-muted); padding: 48px 0 0; margin-top: 64px; border-top: 1px solid var(--border); }
    .footer-content { max-width: 1200px; margin: 0 auto; padding: 0 24px; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 32px; @media (max-width: 768px) { grid-template-columns: 1fr; } }
    .footer-brand { display: flex; flex-direction: column; gap: 8px; }
    .footer-brand span { font-size: 1.3rem; font-weight: 700; color: var(--text); letter-spacing: -.01em; }
    .footer-brand mat-icon { color: var(--accent); font-size: 2rem; width: 2rem; height: 2rem; }
    .footer-links { display: flex; flex-direction: column; gap: 8px; }
    .footer-links h4 { color: var(--text); margin: 0 0 8px; font-size: .95rem; font-weight: 600; }
    .footer-links a { color: var(--text-muted); text-decoration: none; transition: color .2s; &:hover { color: var(--accent); } }
    .footer-bottom { text-align: center; padding: 24px; margin-top: 32px; border-top: 1px solid var(--border); font-size: .85rem; }
  `]
})
export class FooterComponent {
  year = new Date().getFullYear();
}
