import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslocoModule } from '@jsverse/transloco';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { CategoryService } from '../../core/services/category.service';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatButtonModule, MatIconModule,
    MatSnackBarModule, TranslocoModule, ProductCardComponent, LoadingComponent
  ],
  template: `
    <!-- Hero -->
    <section class="hero">
      <div class="hero-content">
        <h1>{{ 'home.heroTitle' | transloco }}</h1>
        <p>{{ 'home.heroSubtitle' | transloco }}</p>
        <div class="hero-actions">
          <a mat-flat-button color="primary" routerLink="/products" class="cta-btn">
            {{ 'common.shopNow' | transloco }} <mat-icon>arrow_forward</mat-icon>
          </a>
          <a mat-stroked-button routerLink="/products" class="cta-btn-secondary">
            {{ 'home.exploreCategories' | transloco }}
          </a>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section container">
      <h2 class="section-title">{{ 'home.shopByCategory' | transloco }}</h2>
      @if (loadingCategories) {
        <app-loading minHeight="120px" />
      } @else {
        <div class="categories-grid">
          @for (cat of categories; track cat.id) {
            <a [routerLink]="['/products']" [queryParams]="{categoryId: cat.id}" class="category-card">
              <div class="cat-icon">
                <mat-icon>category</mat-icon>
              </div>
              <span class="cat-name">{{ cat.name }}</span>
              <span class="cat-count">{{ cat.productCount }} {{ 'common.items' | transloco }}</span>
            </a>
          }
        </div>
      }
    </section>

    <!-- Featured Products -->
    <section class="section container">
      <div class="section-header">
        <h2 class="section-title">{{ 'home.featuredProducts' | transloco }}</h2>
        <a mat-button routerLink="/products" color="primary">{{ 'common.viewAll' | transloco }} <mat-icon>arrow_forward</mat-icon></a>
      </div>
      @if (loadingProducts) {
        <app-loading />
      } @else {
        <div class="product-grid">
          @for (product of featuredProducts; track product.id) {
            <app-product-card [product]="product" (addToCart)="onAddToCart($event)" />
          }
        </div>
      }
    </section>

    <!-- New Arrivals -->
    <section class="section container">
      <div class="section-header">
        <h2 class="section-title">{{ 'home.newArrivals' | transloco }}</h2>
        <a mat-button routerLink="/products" [queryParams]="{sortBy: 'createdAt'}" color="primary">{{ 'common.viewAll' | transloco }} <mat-icon>arrow_forward</mat-icon></a>
      </div>
      @if (loadingNew) {
        <app-loading />
      } @else {
        <div class="product-grid">
          @for (product of newProducts; track product.id) {
            <app-product-card [product]="product" (addToCart)="onAddToCart($event)" />
          }
        </div>
      }
    </section>

    <!-- Promo Banner -->
    <section class="promo-banner">
      <div class="promo-content">
        <h2>{{ 'home.promoTitle' | transloco }}</h2>
        <p>{{ 'home.promoDesc' | transloco:{ code: 'FREESHIP' } }}</p>
        <a mat-flat-button color="primary" routerLink="/products">{{ 'common.shopNow' | transloco }}</a>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: var(--accent-subtle);
      border-bottom: 1px solid var(--border);
      color: var(--text);
      padding: 104px 24px;
      text-align: center;
    }
    .hero-content h1 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; letter-spacing: -.03em; margin: 0 0 16px; }
    .hero-content p { font-size: 1.2rem; margin: 0 0 32px; color: var(--text-muted); }
    .hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .cta-btn { height: 52px; font-size: 1.05rem; padding: 0 32px; border-radius: var(--radius-sm); font-weight: 600; }
    .cta-btn-secondary { height: 52px; font-size: 1.05rem; padding: 0 32px; border-radius: var(--radius-sm); font-weight: 600; color: var(--accent); border-color: var(--accent); }
    .section { padding: 64px 0; }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }
    .category-card {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: var(--surface); border-radius: var(--radius); padding: 24px 16px; text-decoration: none;
      color: inherit; transition: transform .2s, box-shadow .2s, border-color .2s; border: 1px solid var(--border);
      &:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); border-color: var(--accent); }
    }
    .cat-icon { width: 56px; height: 56px; border-radius: 50%; background: var(--accent-subtle); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; mat-icon { color: var(--accent); font-size: 2rem; width: 2rem; height: 2rem; } }
    .cat-name { font-weight: 600; font-size: .95rem; }
    .cat-count { font-size: .8rem; color: var(--text-muted); }
    .promo-banner { background: var(--text); padding: 64px 24px; text-align: center; margin-top: 32px; }
    .promo-content h2 { color: white; font-size: 2rem; letter-spacing: -.02em; margin: 0 0 8px; }
    .promo-content p { color: rgba(255,255,255,.75); margin: 0 0 24px; font-size: 1.1rem; }
    .promo-content strong { color: #fff; }
  `]
})
export class HomeComponent implements OnInit {
  featuredProducts: Product[] = [];
  newProducts: Product[] = [];
  categories: Category[] = [];
  loadingProducts = true;
  loadingNew = true;
  loadingCategories = true;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.productService.getProducts({ isFeatured: true, pageSize: 8 }).subscribe(res => {
      if (res.success) this.featuredProducts = res.data.items;
      this.loadingProducts = false;
    });

    this.productService.getProducts({ sortBy: 'createdAt', pageSize: 8 }).subscribe(res => {
      if (res.success) this.newProducts = res.data.items;
      this.loadingNew = false;
    });

    this.categoryService.getCategories().subscribe(res => {
      if (res.success) this.categories = res.data.slice(0, 6);
      this.loadingCategories = false;
    });
  }

  onAddToCart(product: Product): void {
    if (!this.authService.isAuthenticated()) {
      this.cartService.addToLocalCart({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        productImageUrl: product.mainImageUrl,
        unitPrice: product.price,
        discountPrice: product.discountPrice,
        quantity: 1
      });
      this.snackBar.open('Added to cart!', 'View Cart', { duration: 3000 });
      return;
    }
    this.cartService.addItem(product.id, 1).subscribe({
      next: () => this.snackBar.open('Added to cart!', '', { duration: 2000, panelClass: 'snack-success' }),
      error: err => this.snackBar.open(err.error?.message || 'Error adding to cart', '', { duration: 3000, panelClass: 'snack-error' })
    });
  }
}
