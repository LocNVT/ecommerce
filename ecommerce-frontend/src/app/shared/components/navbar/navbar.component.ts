import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule,
    TranslocoModule, LanguageSwitcherComponent
  ],
  template: `
    <mat-toolbar class="navbar">
      <a routerLink="/" class="brand">
        <mat-icon>shopping_bag</mat-icon>
        <span class="brand-name">ShopApp</span>
      </a>

      <nav class="nav-links">
        <a mat-button routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">{{ 'nav.home' | transloco }}</a>
        <a mat-button routerLink="/products" routerLinkActive="active">{{ 'nav.products' | transloco }}</a>
      </nav>

      <span class="spacer"></span>

      <app-language-switcher />

      <a mat-icon-button routerLink="/cart">
        <mat-icon [matBadge]="cartService.cartCount() || null" matBadgeColor="accent">shopping_cart</mat-icon>
      </a>

      @if (authService.isAuthenticated()) {
        @if (authService.isAdmin()) {
          <a mat-button routerLink="/admin">{{ 'nav.admin' | transloco }}</a>
        }
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
          {{ authService.currentUser()?.firstName }}
          <mat-icon>arrow_drop_down</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <a mat-menu-item routerLink="/profile"><mat-icon>person</mat-icon> {{ 'nav.profile' | transloco }}</a>
          <a mat-menu-item routerLink="/orders"><mat-icon>receipt_long</mat-icon> {{ 'nav.orders' | transloco }}</a>
          <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon> {{ 'nav.logout' | transloco }}</button>
        </mat-menu>
      } @else {
        <a mat-button routerLink="/auth/login">{{ 'nav.login' | transloco }}</a>
        <a mat-flat-button routerLink="/auth/register" color="primary" class="signup-btn">{{ 'nav.signup' | transloco }}</a>
      }
    </mat-toolbar>
  `,
  styles: [`
    .navbar { position: sticky; top: 0; z-index: 100; background: var(--surface); color: var(--text); border-bottom: 1px solid var(--border); box-shadow: none; }
    .brand { display: flex; align-items: center; gap: 8px; color: var(--text); text-decoration: none; font-size: 1.2rem; font-weight: 700; letter-spacing: -.01em; margin-right: 24px; }
    .brand mat-icon { color: var(--accent); }
    .brand-name { @media (max-width: 600px) { display: none; } }
    .nav-links { display: flex; gap: 4px; @media (max-width: 768px) { display: none; } }
    .nav-links a, .spacer ~ a[mat-button], .spacer ~ button[mat-button] { color: var(--text); font-weight: 500; }
    .spacer { flex: 1; }
    a.active { background: var(--accent-subtle); color: var(--accent); border-radius: var(--radius-sm); }
    .signup-btn { border-radius: var(--radius-sm); font-weight: 600; margin-left: 4px; }
  `]
})
export class NavbarComponent {
  constructor(
    public authService: AuthService,
    public cartService: CartService,
    private router: Router
  ) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
