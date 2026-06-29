import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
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
    MatSnackBarModule, ProductCardComponent, LoadingComponent
  ],
  template: `
    <!-- Hero -->
    <section class="hero">
      <div class="hero-content">
        <h1>Shop the Latest Trends</h1>
        <p>Discover amazing products at unbeatable prices</p>
        <div class="hero-actions">
          <a mat-raised-button color="accent" routerLink="/products" class="cta-btn">
            Shop Now <mat-icon>arrow_forward</mat-icon>
          </a>
          <a mat-stroked-button routerLink="/products" class="cta-btn-secondary">
            Explore Categories
          </a>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section container">
      <h2 class="section-title">Shop by Category</h2>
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
              <span class="cat-count">{{ cat.productCount }} items</span>
            </a>
          }
        </div>
      }
    </section>

    <!-- Featured Products -->
    <section class="section container">
      <div class="section-header">
        <h2 class="section-title">Featured Products</h2>
        <a mat-button routerLink="/products" color="primary">View All <mat-icon>arrow_forward</mat-icon></a>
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
        <h2 class="section-title">New Arrivals</h2>
        <a mat-button routerLink="/products" [queryParams]="{sortBy: 'createdAt'}" color="primary">View All <mat-icon>arrow_forward</mat-icon></a>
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
        <h2>Free Shipping on Orders Over $50</h2>
        <p>Use code <strong>FREESHIP</strong> at checkout</p>
        <a mat-raised-button color="primary" routerLink="/products">Shop Now</a>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #4a148c 0%, #7c4dff 50%, #e040fb 100%);
      color: white;
      padding: 96px 24px;
      text-align: center;
    }
    .hero-content h1 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; margin: 0 0 16px; }
    .hero-content p { font-size: 1.2rem; margin: 0 0 32px; opacity: .9; }
    .hero-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
    .cta-btn { height: 52px; font-size: 1.1rem; padding: 0 32px; }
    .cta-btn-secondary { color: white; border-color: rgba(255,255,255,.6); height: 52px; font-size: 1.1rem; padding: 0 32px; }
    .section { padding: 64px 0; }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }
    .category-card {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: white; border-radius: 12px; padding: 24px 16px; text-decoration: none;
      color: inherit; transition: transform .2s, box-shadow .2s; border: 2px solid transparent;
      &:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,.1); border-color: #7c4dff; }
    }
    .cat-icon { width: 56px; height: 56px; border-radius: 50%; background: #f3e5f5; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; mat-icon { color: #7c4dff; font-size: 2rem; } }
    .cat-name { font-weight: 600; font-size: .95rem; }
    .cat-count { font-size: .8rem; color: #777; }
    .promo-banner { background: linear-gradient(90deg, #ff6f00, #ffc400); padding: 64px 24px; text-align: center; margin-top: 32px; }
    .promo-content h2 { color: white; font-size: 2rem; margin: 0 0 8px; }
    .promo-content p { color: rgba(255,255,255,.9); margin: 0 0 24px; font-size: 1.1rem; }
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
