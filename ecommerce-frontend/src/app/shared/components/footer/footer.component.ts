import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-brand">
          <mat-icon>shopping_bag</mat-icon>
          <span>ShopApp</span>
          <p>Your one-stop shop for everything.</p>
        </div>
        <div class="footer-links">
          <h4>Shop</h4>
          <a routerLink="/products">All Products</a>
          <a routerLink="/products?isFeatured=true">Featured</a>
        </div>
        <div class="footer-links">
          <h4>Account</h4>
          <a routerLink="/auth/login">Login</a>
          <a routerLink="/auth/register">Register</a>
          <a routerLink="/orders">My Orders</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; {{ year }} ShopApp. All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer { background: #1a1a2e; color: #ccc; padding: 48px 0 0; margin-top: 64px; }
    .footer-content { max-width: 1200px; margin: 0 auto; padding: 0 24px; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 32px; @media (max-width: 768px) { grid-template-columns: 1fr; } }
    .footer-brand { display: flex; flex-direction: column; gap: 8px; }
    .footer-brand span { font-size: 1.3rem; font-weight: 700; color: white; }
    .footer-brand mat-icon { color: #7c4dff; font-size: 2rem; }
    .footer-links { display: flex; flex-direction: column; gap: 8px; }
    .footer-links h4 { color: white; margin: 0 0 8px; font-size: 1rem; }
    .footer-links a { color: #aaa; text-decoration: none; transition: color .2s; &:hover { color: white; } }
    .footer-bottom { text-align: center; padding: 24px; margin-top: 32px; border-top: 1px solid rgba(255,255,255,.1); font-size: .85rem; }
  `]
})
export class FooterComponent {
  year = new Date().getFullYear();
}
