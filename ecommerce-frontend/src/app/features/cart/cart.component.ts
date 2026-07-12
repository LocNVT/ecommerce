import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { AppCurrencyPipe } from '../../shared/pipes/app-currency.pipe';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Cart, CartItem, LocalCartItem } from '../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatButtonModule, MatIconModule, MatTableModule,
    MatDividerModule, MatSnackBarModule, LoadingComponent,
    TranslocoModule, AppCurrencyPipe
  ],
  template: `
    <div class="container" style="padding: 32px 24px;">
      <div class="page-header">
        <h1>{{ 'cart.title' | transloco }}</h1>
      </div>

      @if (loading) {
        <app-loading />
      } @else if (items.length === 0) {
        <div class="empty-cart">
          <mat-icon>shopping_cart</mat-icon>
          <h3>{{ 'cart.emptyTitle' | transloco }}</h3>
          <p>{{ 'cart.emptySubtitle' | transloco }}</p>
          <a mat-raised-button color="primary" routerLink="/products">{{ 'cart.continueShopping' | transloco }}</a>
        </div>
      } @else {
        <div class="cart-layout">
          <!-- Items -->
          <div class="cart-items">
            @for (item of items; track item.id || item.productId) {
              <div class="cart-item">
                <img [src]="item.productImageUrl || 'https://via.placeholder.com/80x80'" [alt]="item.productName" class="item-image" />
                <div class="item-details">
                  <h4 class="item-name">{{ item.productName }}</h4>
                  <p class="item-sku">{{ 'cart.sku' | transloco }}: {{ item.productSku }}</p>
                  <div class="item-price">
                    @if (isServerCart) {
                      {{ getServerItemPrice(item) | appCurrency }}
                    } @else {
                      {{ getLocalItemPrice(item) | appCurrency }}
                    }
                  </div>
                </div>
                <div class="item-qty">
                  <button mat-icon-button (click)="decreaseQty(item)" [disabled]="item.quantity <= 1">
                    <mat-icon>remove</mat-icon>
                  </button>
                  <span class="qty-display">{{ item.quantity }}</span>
                  <button mat-icon-button (click)="increaseQty(item)">
                    <mat-icon>add</mat-icon>
                  </button>
                </div>
                <div class="item-total">
                  @if (isServerCart) {
                    {{ getServerItemTotal(item) | appCurrency }}
                  } @else {
                    {{ getLocalItemTotal(item) | appCurrency }}
                  }
                </div>
                <button mat-icon-button color="warn" (click)="removeItem(item)">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            }
          </div>

          <!-- Summary -->
          <div class="cart-summary">
            <h3>{{ 'cart.orderSummary' | transloco }}</h3>
            <mat-divider />
            <div class="summary-row">
              <span>{{ 'cart.subtotalItems' | transloco: { count: items.length } }}</span>
              <span>{{ subTotal | appCurrency }}</span>
            </div>
            <div class="summary-row">
              <span>{{ 'cart.shipping' | transloco }}</span>
              <span>{{ subTotal >= 50 ? ('cart.free' | transloco) : (9.99 | appCurrency) }}</span>
            </div>
            <div class="summary-row">
              <span>{{ 'cart.tax' | transloco }}</span>
              <span>{{ subTotal * 0.08 | appCurrency }}</span>
            </div>
            <mat-divider />
            <div class="summary-row total-row">
              <span>{{ 'cart.total' | transloco }}</span>
              <span>{{ (subTotal + (subTotal >= 50 ? 0 : 9.99) + subTotal * 0.08) | appCurrency }}</span>
            </div>

            @if (isAuthenticated) {
              <a mat-raised-button color="primary" routerLink="/checkout" class="checkout-btn">
                {{ 'cart.proceedToCheckout' | transloco }} <mat-icon>arrow_forward</mat-icon>
              </a>
            } @else {
              <a mat-raised-button color="primary" routerLink="/auth/login" class="checkout-btn">
                {{ 'cart.signInToCheckout' | transloco }} <mat-icon>login</mat-icon>
              </a>
            }

            <a mat-button routerLink="/products" class="continue-btn">
              <mat-icon>arrow_back</mat-icon> {{ 'cart.continueShopping' | transloco }}
            </a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .empty-cart { text-align: center; padding: 80px 24px; mat-icon { font-size: 5rem; width: 5rem; height: 5rem; color: #ddd; } h3 { color: #666; } p { color: #999; } }
    .cart-layout { display: grid; grid-template-columns: 1fr 360px; gap: 32px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .cart-items { display: flex; flex-direction: column; gap: 16px; }
    .cart-item { display: flex; align-items: center; gap: 16px; background: white; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .item-image { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; flex-shrink: 0; }
    .item-details { flex: 1; }
    .item-name { margin: 0 0 4px; font-weight: 600; }
    .item-sku { color: #999; font-size: .8rem; margin: 0 0 4px; }
    .item-price { color: #7c4dff; font-weight: 600; }
    .item-qty { display: flex; align-items: center; gap: 8px; }
    .qty-display { min-width: 24px; text-align: center; font-weight: 600; }
    .item-total { font-weight: 700; min-width: 80px; text-align: right; }
    .cart-summary { background: white; border-radius: 12px; padding: 24px; height: fit-content; position: sticky; top: 80px; }
    .cart-summary h3 { margin: 0 0 16px; }
    .summary-row { display: flex; justify-content: space-between; padding: 12px 0; color: #444; }
    .total-row { font-weight: 700; font-size: 1.1rem; color: #1a1a2e; }
    .checkout-btn { width: 100%; height: 52px; font-size: 1rem; margin-top: 16px; }
    .continue-btn { width: 100%; margin-top: 8px; }
    mat-divider { margin: 4px 0; }
  `]
})
export class CartComponent implements OnInit {
  items: any[] = [];
  subTotal = 0;
  loading = false;
  isServerCart = false;

  constructor(
    public cartService: CartService,
    public authService: AuthService,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {}

  get isAuthenticated() { return this.authService.isAuthenticated(); }

  ngOnInit(): void {
    if (this.isAuthenticated) {
      this.loading = true;
      this.cartService.getCart().subscribe({
        next: res => {
          if (res.success) {
            this.items = res.data.items;
            this.subTotal = res.data.subTotal;
            this.isServerCart = true;
          }
          this.loading = false;
        },
        error: () => this.loading = false
      });
    } else {
      this.items = this.cartService.getLocalCart();
      this.calculateLocalSubTotal();
      this.isServerCart = false;
    }
  }

  getServerItemPrice(item: any): number { return item.discountPrice ?? item.unitPrice; }
  getServerItemTotal(item: any): number { return item.lineTotal; }
  getLocalItemPrice(item: LocalCartItem): number { return item.discountPrice ?? item.unitPrice; }
  getLocalItemTotal(item: LocalCartItem): number { return (item.discountPrice ?? item.unitPrice) * item.quantity; }

  calculateLocalSubTotal(): void {
    this.subTotal = this.items.reduce((sum: number, i: LocalCartItem) => sum + this.getLocalItemTotal(i), 0);
  }

  decreaseQty(item: any): void {
    if (item.quantity <= 1) return;
    item.quantity--;
    if (this.isServerCart) {
      this.cartService.updateItem(item.id, item.quantity).subscribe();
      this.subTotal = this.items.reduce((s: number, i: any) => s + i.lineTotal, 0);
    } else {
      this.calculateLocalSubTotal();
      localStorage.setItem('local_cart', JSON.stringify(this.items));
    }
  }

  increaseQty(item: any): void {
    item.quantity++;
    if (this.isServerCart) {
      this.cartService.updateItem(item.id, item.quantity).subscribe();
      this.subTotal = this.items.reduce((s: number, i: any) => s + i.lineTotal, 0);
    } else {
      this.calculateLocalSubTotal();
      localStorage.setItem('local_cart', JSON.stringify(this.items));
    }
  }

  removeItem(item: any): void {
    if (this.isServerCart) {
      this.cartService.removeItem(item.id).subscribe({
        next: () => {
          this.items = this.items.filter((i: any) => i.id !== item.id);
          this.subTotal = this.items.reduce((s: number, i: any) => s + i.lineTotal, 0);
          this.snackBar.open(this.transloco.translate('cart.itemRemoved'), '', { duration: 2000 });
        }
      });
    } else {
      this.cartService.removeFromLocalCart(item.productId);
      this.items = this.cartService.getLocalCart();
      this.calculateLocalSubTotal();
      this.snackBar.open('Item removed', '', { duration: 2000 });
    }
  }
}
