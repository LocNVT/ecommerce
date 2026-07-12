import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { AppCurrencyPipe } from '../../shared/pipes/app-currency.pipe';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatTabsModule,
    MatSnackBarModule, MatInputModule, MatFormFieldModule,
    LoadingComponent, TranslocoModule, AppCurrencyPipe
  ],
  template: `
    <div class="container" style="padding: 32px 24px;">
      @if (loading) {
        <app-loading minHeight="500px" />
      } @else if (product) {
        <nav class="breadcrumb">
          <a routerLink="/">{{ 'productDetail.breadcrumbHome' | transloco }}</a> /
          <a routerLink="/products">{{ 'productDetail.breadcrumbProducts' | transloco }}</a> /
          <span>{{ product.name }}</span>
        </nav>

        <div class="product-detail-grid">
          <!-- Images -->
          <div class="images-panel">
            <div class="main-image-container">
              <img [src]="selectedImage || 'https://via.placeholder.com/600x500?text=No+Image'"
                [alt]="product.name" class="main-image" />
            </div>
            @if (product.images && product.images.length > 1) {
              <div class="thumbnails">
                @for (img of product.images; track img.id) {
                  <img [src]="img.imageUrl" [alt]="product.name"
                    class="thumbnail" [class.active]="selectedImage === img.imageUrl"
                    (click)="selectedImage = img.imageUrl" />
                }
              </div>
            }
          </div>

          <!-- Info -->
          <div class="info-panel">
            <p class="brand-label">{{ product.brandName }}</p>
            <h1 class="product-title">{{ product.name }}</h1>
            <p class="sku">{{ 'productDetail.sku' | transloco }}: {{ product.sku }}</p>

            <div class="rating-row">
              @for (star of [1,2,3,4,5]; track $index) {
                <mat-icon class="star" [class.filled]="$index < product.averageRating">star</mat-icon>
              }
              <span class="reviews">({{ product.reviewCount }} {{ 'productDetail.reviews' | transloco }})</span>
            </div>

            <div class="price-block">
              @if (product.discountPrice) {
                <span class="price-current">{{ product.discountPrice | appCurrency }}</span>
                <span class="price-was">{{ product.price | appCurrency }}</span>
                <span class="discount-pct">
                  {{ ((1 - product.discountPrice / product.price) * 100) | number:'1.0-0' }}% {{ 'productDetail.off' | transloco }}
                </span>
              } @else {
                <span class="price-current">{{ product.price | appCurrency }}</span>
              }
            </div>

            <div class="stock-info" [class.low]="product.stockQuantity > 0 && product.stockQuantity < 10">
              @if (product.stockQuantity > 0) {
                <mat-icon>check_circle</mat-icon>
                <span>{{ product.stockQuantity > 10 ? ('productDetail.inStock' | transloco) : ('productDetail.onlyLeft' | transloco: { count: product.stockQuantity }) }}</span>
              } @else {
                <mat-icon color="warn">cancel</mat-icon>
                <span class="out-of-stock-text">{{ 'productDetail.outOfStock' | transloco }}</span>
              }
            </div>

            <div class="quantity-row">
              <button mat-icon-button (click)="qty.setValue(Math.max(1, (qty.value || 1) - 1))" [disabled]="(qty.value || 1) <= 1">
                <mat-icon>remove</mat-icon>
              </button>
              <mat-form-field appearance="outline" class="qty-field">
                <input matInput type="number" [formControl]="qty" min="1" [max]="product.stockQuantity" />
              </mat-form-field>
              <button mat-icon-button (click)="qty.setValue(Math.min(product.stockQuantity, (qty.value || 1) + 1))" [disabled]="(qty.value || 1) >= product.stockQuantity">
                <mat-icon>add</mat-icon>
              </button>
            </div>

            <div class="action-buttons">
              <button mat-raised-button color="primary" [disabled]="product.stockQuantity === 0" (click)="addToCart()">
                <mat-icon>add_shopping_cart</mat-icon>
                {{ 'productDetail.addToCart' | transloco }}
              </button>
              <button mat-raised-button color="accent" [disabled]="product.stockQuantity === 0" (click)="buyNow()">
                <mat-icon>flash_on</mat-icon>
                {{ 'productDetail.buyNow' | transloco }}
              </button>
            </div>

            <div class="meta-tags">
              <mat-icon>local_offer</mat-icon>
              {{ 'productDetail.category' | transloco }}: <strong>{{ product.categoryName }}</strong>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="description-section">
          <mat-tab-group>
            <mat-tab [label]="'productDetail.tabDescription' | transloco">
              <div class="tab-content">
                {{ product.description || ('productDetail.noDescription' | transloco) }}
              </div>
            </mat-tab>
            <mat-tab [label]="'productDetail.tabSpecifications' | transloco">
              <div class="tab-content">
                <table class="specs-table">
                  <tr><td>{{ 'productDetail.sku' | transloco }}</td><td>{{ product.sku }}</td></tr>
                  <tr><td>{{ 'productDetail.brand' | transloco }}</td><td>{{ product.brandName }}</td></tr>
                  <tr><td>{{ 'productDetail.category' | transloco }}</td><td>{{ product.categoryName }}</td></tr>
                  <tr><td>{{ 'productDetail.inStockLabel' | transloco }}</td><td>{{ product.stockQuantity }}</td></tr>
                </table>
              </div>
            </mat-tab>
          </mat-tab-group>
        </div>
      }
    </div>
  `,
  styles: [`
    .breadcrumb { color: #777; font-size: .9rem; margin-bottom: 24px; a { color: #7c4dff; text-decoration: none; } span { margin: 0 6px; } }
    .product-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .main-image-container { border-radius: 16px; overflow: hidden; background: white; }
    .main-image { width: 100%; max-height: 500px; object-fit: contain; }
    .thumbnails { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
    .thumbnail { width: 72px; height: 72px; object-fit: cover; border-radius: 8px; cursor: pointer; border: 2px solid transparent; transition: border-color .2s; &.active, &:hover { border-color: #7c4dff; } }
    .brand-label { color: #7c4dff; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px; }
    .product-title { font-size: 2rem; font-weight: 700; margin: 0 0 8px; line-height: 1.2; }
    .sku { color: #999; font-size: .85rem; margin: 0 0 16px; }
    .rating-row { display: flex; align-items: center; gap: 4px; margin-bottom: 20px; }
    .star { font-size: 20px; width: 20px; height: 20px; color: #ddd; &.filled { color: #ffc107; } }
    .reviews { color: #777; font-size: .9rem; margin-left: 8px; }
    .price-block { display: flex; align-items: baseline; gap: 12px; margin-bottom: 20px; }
    .price-current { font-size: 2.2rem; font-weight: 800; color: #1a1a2e; }
    .price-was { font-size: 1.2rem; color: #999; text-decoration: line-through; }
    .discount-pct { background: #e53935; color: white; padding: 2px 8px; border-radius: 4px; font-size: .85rem; font-weight: 700; }
    .stock-info { display: flex; align-items: center; gap: 6px; margin-bottom: 20px; color: #2e7d32; &.low { color: #f57c00; } mat-icon { font-size: 1.2rem; } }
    .out-of-stock-text { color: #c62828; }
    .quantity-row { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; }
    .qty-field { width: 70px; }
    .action-buttons { display: flex; gap: 12px; margin-bottom: 24px; button { height: 52px; font-size: 1rem; flex: 1; } }
    .meta-tags { display: flex; align-items: center; gap: 8px; color: #666; mat-icon { font-size: 1rem; } }
    .description-section { margin-top: 48px; background: white; border-radius: 12px; padding: 8px; }
    .tab-content { padding: 24px; line-height: 1.8; color: #444; }
    .specs-table { width: 100%; border-collapse: collapse; td { padding: 10px 16px; border-bottom: 1px solid #f0f0f0; &:first-child { color: #666; font-weight: 500; width: 40%; } } }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  selectedImage = '';
  loading = true;
  qty = new FormControl(1);
  Math = Math;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void {
    const id = +this.route.snapshot.params['id'];
    this.productService.getProduct(id).subscribe({
      next: res => {
        if (res.success) {
          this.product = res.data;
          this.selectedImage = res.data.images?.find(i => i.isMain)?.imageUrl || res.data.mainImageUrl || '';
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  addToCart(): void {
    if (!this.product) return;
    const quantity = this.qty.value || 1;
    if (!this.authService.isAuthenticated()) {
      this.cartService.addToLocalCart({ productId: this.product.id, productName: this.product.name, productSku: this.product.sku, productImageUrl: this.selectedImage, unitPrice: this.product.price, discountPrice: this.product.discountPrice, quantity });
      this.snackBar.open(this.transloco.translate('productDetail.addedToCart'), '', { duration: 2000, panelClass: 'snack-success' });
      return;
    }
    this.cartService.addItem(this.product.id, quantity).subscribe({
      next: () => this.snackBar.open(this.transloco.translate('productDetail.addedToCart'), '', { duration: 2000, panelClass: 'snack-success' }),
      error: err => this.snackBar.open(err.error?.message || this.transloco.translate('productDetail.error'), '', { duration: 3000 })
    });
  }

  buyNow(): void {
    this.addToCart();
  }
}
