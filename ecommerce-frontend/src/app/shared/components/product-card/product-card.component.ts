import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <mat-card class="product-card" [class.out-of-stock]="product.stockQuantity === 0">
      <a [routerLink]="['/products', product.id]" class="card-image-link">
        <img mat-card-image
          [src]="product.mainImageUrl || 'https://via.placeholder.com/300x300?text=No+Image'"
          [alt]="product.name"
          class="product-image"
          loading="lazy" />
        @if (product.discountPrice) {
          <mat-chip class="discount-badge" color="warn">SALE</mat-chip>
        }
        @if (product.stockQuantity === 0) {
          <div class="out-of-stock-overlay">Out of Stock</div>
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
            <span class="price-sale">{{ product.discountPrice | currency }}</span>
            <span class="price-original">{{ product.price | currency }}</span>
          } @else {
            <span class="price">{{ product.price | currency }}</span>
          }
        </div>
      </mat-card-content>

      <mat-card-actions class="card-actions">
        <button mat-raised-button color="primary"
          [disabled]="product.stockQuantity === 0"
          (click)="onAddToCart()">
          <mat-icon>add_shopping_cart</mat-icon>
          Add to Cart
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .product-card { display: flex; flex-direction: column; height: 100%; transition: transform .2s, box-shadow .2s; position: relative; cursor: pointer; }
    .product-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,.15); }
    .card-image-link { display: block; position: relative; overflow: hidden; }
    .product-image { width: 100%; height: 220px; object-fit: cover; transition: transform .3s; }
    .product-card:hover .product-image { transform: scale(1.05); }
    .discount-badge { position: absolute; top: 8px; left: 8px; font-size: 0.7rem; }
    .out-of-stock-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.5); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem; }
    .card-content { flex: 1; padding: 12px 16px 0; }
    .product-brand { color: #777; font-size: .8rem; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px; }
    .product-name { margin: 0 0 8px; font-size: .95rem; font-weight: 600; line-height: 1.3; }
    .product-name a { color: inherit; text-decoration: none; &:hover { color: #7c4dff; } }
    .rating { display: flex; align-items: center; gap: 2px; margin-bottom: 8px; }
    .star { font-size: 16px; width: 16px; height: 16px; color: #ddd; }
    .star.filled { color: #ffc107; }
    .review-count { font-size: .8rem; color: #777; margin-left: 4px; }
    .price-row { display: flex; align-items: center; gap: 8px; }
    .price, .price-sale { font-size: 1.1rem; font-weight: 700; color: #1a1a2e; }
    .price-sale { color: #e53935; }
    .price-original { font-size: .9rem; color: #999; text-decoration: line-through; }
    .card-actions { padding: 8px 16px 16px; }
    button { width: 100%; }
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
