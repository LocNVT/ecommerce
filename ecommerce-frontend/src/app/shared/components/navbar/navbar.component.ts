import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule
  ],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <a routerLink="/" class="brand">
        <mat-icon>shopping_bag</mat-icon>
        <span class="brand-name">ShopApp</span>
      </a>

      <nav class="nav-links">
        <a mat-button routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Home</a>
        <a mat-button routerLink="/products" routerLinkActive="active">Products</a>
      </nav>

      <span class="spacer"></span>

      <a mat-icon-button routerLink="/cart">
        <mat-icon [matBadge]="cartService.cartCount() || null" matBadgeColor="accent">shopping_cart</mat-icon>
      </a>

      @if (authService.isAuthenticated()) {
        @if (authService.isAdmin()) {
          <a mat-button routerLink="/admin">Admin</a>
        }
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
          {{ authService.currentUser()?.firstName }}
          <mat-icon>arrow_drop_down</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <a mat-menu-item routerLink="/profile"><mat-icon>person</mat-icon> Profile</a>
          <a mat-menu-item routerLink="/orders"><mat-icon>receipt_long</mat-icon> Orders</a>
          <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon> Logout</button>
        </mat-menu>
      } @else {
        <a mat-button routerLink="/auth/login">Login</a>
        <a mat-raised-button routerLink="/auth/register" color="accent">Sign Up</a>
      }
    </mat-toolbar>
  `,
  styles: [`
    .navbar { position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 8px rgba(0,0,0,.2); }
    .brand { display: flex; align-items: center; gap: 8px; color: white; text-decoration: none; font-size: 1.2rem; font-weight: 700; margin-right: 24px; }
    .brand-name { @media (max-width: 600px) { display: none; } }
    .nav-links { display: flex; gap: 4px; @media (max-width: 768px) { display: none; } }
    .spacer { flex: 1; }
    a.active { background: rgba(255,255,255,0.15); border-radius: 4px; }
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
