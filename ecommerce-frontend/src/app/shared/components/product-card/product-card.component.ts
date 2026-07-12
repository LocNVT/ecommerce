import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@jsverse/transloco';
import { Product } from '../../../core/models/product.model';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, TranslocoModule, AppCurrencyPipe],
  template: `
    <mat-card class="product-card" [class.out-of-stock]="product.stockQuantity === 0">
      <a [routerLink]="['/products', product.id]" class="card-image-link">
        <img mat-card-image
          [src]="product.mainImageUrl || 'https://via.placeholder.com/300x300?text=No+Image'"
          [alt]="product.name"
          class="product-image"
          loading="lazy" />
        @if (product.discountPrice) {
          <span class="discount-badge">{{ 'common.sale' | transloco }}</span>
        }
        @if (product.stockQuantity === 0) {
          <div class="out-of-stock-overlay">{{ 'common.outOfStock' | transloco }}</div>
        }
      </a>

      <mat-card-content class="card-content">
        <p class="product-brand">{{ product.brandName }}</p>
        <h3 class="product-name">
          <a [routerLink]="['/products', product.id]">{{ product.name }}</a>
        </h3>

        <div class="rating">
          @for (star of stars; track $index) {
            <mat-icon class="star" [class.filled]="$index < product.averageRating">star</mat-icon>
          }
          <span class="review-count">({{ product.reviewCount }})</span>
        </div>

        <div class="price-row">
          @if (product.discountPrice) {
            <span class="price-sale">{{ product.discountPrice | appCurrency }}</span>
            <span class="price-original">{{ product.price | appCurrency }}</span>
          } @else {
            <span class="price">{{ product.price | appCurrency }}</span>
          }
        </div>
      </mat-card-content>

      <mat-card-actions class="card-actions">
        <button mat-raised-button color="primary"
          [disabled]="product.stockQuantity === 0"
          (click)="onAddToCart()">
          <mat-icon>add_shopping_cart</mat-icon>
          {{ 'common.addToCart' | transloco }}
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .product-card { display: flex; flex-direction: column; height: 100%; transition: transform .2s, box-shadow .2s; position: relative; cursor: pointer; border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-sm); overflow: hidden; }
    .product-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
    .card-image-link { display: block; position: relative; overflow: hidden; }
    .product-image { width: 100%; height: 220px; object-fit: cover; transition: transform .3s; }
    .product-card:hover .product-image { transform: scale(1.04); }
    .discount-badge { position: absolute; top: 10px; left: 10px; background: var(--accent); color: #fff; font-size: .68rem; font-weight: 600; letter-spacing: .05em; padding: 3px 9px; border-radius: 999px; }
    .out-of-stock-overlay { position: absolute; inset: 0; background: rgba(17,24,39,.55); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 1.05rem; }
    .card-content { flex: 1; padding: 14px 16px 0; }
    .product-brand { color: var(--text-muted); font-size: .72rem; text-transform: uppercase; letter-spacing: .08em; font-weight: 500; margin: 0 0 4px; }
    .product-name { margin: 0 0 8px; font-size: .95rem; font-weight: 600; line-height: 1.35; }
    .product-name a { color: inherit; text-decoration: none; &:hover { color: var(--accent); } }
    .rating { display: flex; align-items: center; gap: 2px; margin-bottom: 8px; }
    .star { font-size: 16px; width: 16px; height: 16px; color: #e5e7eb; }
    .star.filled { color: #f59e0b; }
    .review-count { font-size: .8rem; color: var(--text-muted); margin-left: 4px; }
    .price-row { display: flex; align-items: center; gap: 8px; }
    .price, .price-sale { font-size: 1.1rem; font-weight: 700; color: var(--text); letter-spacing: -.01em; }
    .price-sale { color: var(--accent); }
    .price-original { font-size: .9rem; color: var(--text-muted); text-decoration: line-through; }
    .card-actions { padding: 10px 16px 16px; }
    button { width: 100%; border-radius: var(--radius-sm); font-weight: 600; }
  `]
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() addToCart = new EventEmitter<Product>();

  stars = [1, 2, 3, 4, 5];

  onAddToCart(): void {
    this.addToCart.emit(this.product);
  }
}
