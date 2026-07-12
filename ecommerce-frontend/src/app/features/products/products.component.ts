import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { BrandService } from '../../core/services/brand.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, ProductFilter } from '../../core/models/product.model';
import { Category, Brand } from '../../core/models/category.model';
import { PagedResult } from '../../core/models/api-response.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatPaginatorModule,
    MatSidenavModule, MatCheckboxModule, MatSliderModule,
    MatSnackBarModule, MatChipsModule, TranslocoModule,
    ProductCardComponent, LoadingComponent
  ],
  template: `
    <div class="container" style="padding-top: 32px;">
      <div class="page-header">
        <h1>{{ 'products.title' | transloco }}</h1>
        <p class="result-count" *ngIf="!loading">{{ 'products.found' | transloco:{ count: pagedResult?.totalCount || 0 } }}</p>
      </div>

      <div class="products-layout">
        <!-- Sidebar Filters -->
        <aside class="filters-panel">
          <h3>{{ 'products.filters' | transloco }}</h3>

          <div class="filter-group">
            <label>{{ 'products.category' | transloco }}</label>
            <mat-form-field appearance="outline" class="full-width">
              <mat-select [formControl]="categoryControl" [placeholder]="'products.allCategories' | transloco">
                <mat-option [value]="null">{{ 'products.allCategories' | transloco }}</mat-option>
                @for (cat of categories; track cat.id) {
                  <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>

          <div class="filter-group">
            <label>{{ 'products.brand' | transloco }}</label>
            <mat-form-field appearance="outline" class="full-width">
              <mat-select [formControl]="brandControl" [placeholder]="'products.allBrands' | transloco">
                <mat-option [value]="null">{{ 'products.allBrands' | transloco }}</mat-option>
                @for (brand of brands; track brand.id) {
                  <mat-option [value]="brand.id">{{ brand.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>

          <div class="filter-group">
            <label>{{ 'products.priceRange' | transloco }}</label>
            <div class="price-inputs">
              <mat-form-field appearance="outline">
                <mat-label>{{ 'products.min' | transloco }}</mat-label>
                <input matInput type="number" [formControl]="minPriceControl" />
              </mat-form-field>
              <span>-</span>
              <mat-form-field appearance="outline">
                <mat-label>{{ 'products.max' | transloco }}</mat-label>
                <input matInput type="number" [formControl]="maxPriceControl" />
              </mat-form-field>
            </div>
          </div>

          <button mat-stroked-button (click)="resetFilters()" class="full-width">
            <mat-icon>clear</mat-icon> {{ 'products.resetFilters' | transloco }}
          </button>
        </aside>

        <!-- Products Area -->
        <main class="products-area">
          <!-- Search & Sort Bar -->
          <div class="search-sort-bar">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>{{ 'products.searchLabel' | transloco }}</mat-label>
              <input matInput [formControl]="searchControl" [placeholder]="'products.searchPlaceholder' | transloco" />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="sort-field">
              <mat-label>{{ 'products.sortBy' | transloco }}</mat-label>
              <mat-select [formControl]="sortControl">
                <mat-option value="createdAt_desc">{{ 'products.sortNewest' | transloco }}</mat-option>
                <mat-option value="price_asc">{{ 'products.sortPriceAsc' | transloco }}</mat-option>
                <mat-option value="price_desc">{{ 'products.sortPriceDesc' | transloco }}</mat-option>
                <mat-option value="rating_desc">{{ 'products.sortTopRated' | transloco }}</mat-option>
                <mat-option value="name_asc">{{ 'products.sortNameAsc' | transloco }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          @if (loading) {
            <app-loading minHeight="400px" />
          } @else if (products.length === 0) {
            <div class="empty-state">
              <mat-icon>search_off</mat-icon>
              <h3>{{ 'products.emptyTitle' | transloco }}</h3>
              <p>{{ 'products.emptyDesc' | transloco }}</p>
              <button mat-raised-button color="primary" (click)="resetFilters()">{{ 'products.clearFilters' | transloco }}</button>
            </div>
          } @else {
            <div class="product-grid">
              @for (product of products; track product.id) {
                <app-product-card [product]="product" (addToCart)="onAddToCart($event)" />
              }
            </div>

            <mat-paginator
              [length]="pagedResult?.totalCount || 0"
              [pageSize]="pageSize"
              [pageSizeOptions]="[12, 24, 48]"
              [pageIndex]="page - 1"
              (page)="onPageChange($event)"
              showFirstLastButtons />
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .products-layout { display: grid; grid-template-columns: 260px 1fr; gap: 24px; padding-bottom: 48px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .filters-panel { background: white; border-radius: 12px; padding: 24px; height: fit-content; position: sticky; top: 80px; }
    .filters-panel h3 { margin: 0 0 20px; font-size: 1.1rem; }
    .filter-group { margin-bottom: 16px; label { font-size: .85rem; color: #666; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; display: block; margin-bottom: 8px; } }
    .price-inputs { display: flex; align-items: center; gap: 8px; mat-form-field { flex: 1; } }
    .full-width { width: 100%; }
    .search-sort-bar { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 200px; }
    .sort-field { width: 200px; }
    .empty-state { text-align: center; padding: 80px 24px; mat-icon { font-size: 4rem; width: 4rem; height: 4rem; color: #ccc; } h3 { color: #666; } p { color: #999; } }
    .result-count { color: #777; margin: 4px 0 0; }
    mat-paginator { margin-top: 32px; }
  `]
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];
  pagedResult: PagedResult<Product> | null = null;
  loading = false;
  page = 1;
  pageSize = 12;

  searchControl = new FormControl('');
  categoryControl = new FormControl<number | null>(null);
  brandControl = new FormControl<number | null>(null);
  minPriceControl = new FormControl<number | null>(null);
  maxPriceControl = new FormControl<number | null>(null);
  sortControl = new FormControl('createdAt_desc');

  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private brandService: BrandService,
    private cartService: CartService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe(res => { if (res.success) this.categories = res.data; });
    this.brandService.getBrands().subscribe(res => { if (res.success) this.brands = res.data; });

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['categoryId']) this.categoryControl.setValue(+params['categoryId'], { emitEvent: false });
      if (params['search']) this.searchControl.setValue(params['search'], { emitEvent: false });
      this.loadProducts();
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$)
    ).subscribe(() => { this.page = 1; this.loadProducts(); });

    ([this.categoryControl, this.brandControl, this.minPriceControl, this.maxPriceControl, this.sortControl] as FormControl[]).forEach(ctrl => {
      ctrl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => { this.page = 1; this.loadProducts(); });
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadProducts(): void {
    this.loading = true;
    const [sortBy, sortDir] = (this.sortControl.value || 'createdAt_desc').split('_');
    const filter: ProductFilter = {
      search: this.searchControl.value || undefined,
      categoryId: this.categoryControl.value || undefined,
      brandId: this.brandControl.value || undefined,
      minPrice: this.minPriceControl.value || undefined,
      maxPrice: this.maxPriceControl.value || undefined,
      sortBy,
      sortDescending: sortDir === 'desc',
      page: this.page,
      pageSize: this.pageSize
    };

    this.productService.getProducts(filter).subscribe({
      next: res => {
        if (res.success) { this.products = res.data.items; this.pagedResult = res.data; }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue(null);
    this.brandControl.setValue(null);
    this.minPriceControl.setValue(null);
    this.maxPriceControl.setValue(null);
    this.sortControl.setValue('createdAt_desc');
    this.page = 1;
  }

  onAddToCart(product: Product): void {
    if (!this.authService.isAuthenticated()) {
      this.cartService.addToLocalCart({ productId: product.id, productName: product.name, productSku: product.sku, productImageUrl: product.mainImageUrl, unitPrice: product.price, discountPrice: product.discountPrice, quantity: 1 });
      this.snackBar.open(this.transloco.translate('common.addedToCart'), '', { duration: 2000 });
      return;
    }
    this.cartService.addItem(product.id, 1).subscribe({
      next: () => this.snackBar.open(this.transloco.translate('common.addedToCart'), '', { duration: 2000, panelClass: 'snack-success' }),
      error: err => this.snackBar.open(err.error?.message || this.transloco.translate('common.error'), '', { duration: 3000, panelClass: 'snack-error' })
    });
  }
}
