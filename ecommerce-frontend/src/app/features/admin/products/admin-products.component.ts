import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { BrandService } from '../../../core/services/brand.service';
import { Product } from '../../../core/models/product.model';
import { inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AppCurrencyPipe } from '../../../shared/pipes/app-currency.pipe';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatDialogModule, MatSnackBarModule, MatPaginatorModule,
    MatSlideToggleModule, MatTooltipModule, LoadingComponent,
    TranslocoModule, AppCurrencyPipe
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>{{ 'admin.products.title' | transloco }}</h1>
        <button mat-raised-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> {{ 'admin.products.addProduct' | transloco }}
        </button>
      </div>

      <div class="search-bar">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'admin.products.searchPlaceholder' | transloco }}</mat-label>
          <input matInput (input)="onSearch($event)" />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <table mat-table [dataSource]="products" class="products-table">
          <ng-container matColumnDef="image">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.products.image' | transloco }}</th>
            <td mat-cell *matCellDef="let p">
              <img [src]="p.mainImageUrl || 'https://via.placeholder.com/48'" class="product-thumb" />
            </td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.name' | transloco }}</th>
            <td mat-cell *matCellDef="let p"><span class="product-name">{{ p.name }}</span><br><small>{{ p.sku }}</small></td>
          </ng-container>
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.products.category' | transloco }}</th>
            <td mat-cell *matCellDef="let p">{{ p.categoryName }}</td>
          </ng-container>
          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.products.price' | transloco }}</th>
            <td mat-cell *matCellDef="let p">
              {{ p.price | appCurrency }}
              @if (p.discountPrice) { <br><small class="discount-price">{{ p.discountPrice | appCurrency }}</small> }
            </td>
          </ng-container>
          <ng-container matColumnDef="stock">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.products.stock' | transloco }}</th>
            <td mat-cell *matCellDef="let p" [class.low-stock]="p.stockQuantity < 10">{{ p.stockQuantity }}</td>
          </ng-container>
          <ng-container matColumnDef="featured">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.products.featured' | transloco }}</th>
            <td mat-cell *matCellDef="let p"><mat-icon [color]="p.isFeatured ? 'primary' : ''">{{ p.isFeatured ? 'star' : 'star_border' }}</mat-icon></td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.actions' | transloco }}</th>
            <td mat-cell *matCellDef="let p">
              <button mat-icon-button color="primary" [matTooltip]="'admin.common.edit' | transloco" (click)="openDialog(p)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" [matTooltip]="'admin.common.delete' | transloco" (click)="deleteProduct(p)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>

        <mat-paginator [length]="total" [pageSize]="pageSize" [pageIndex]="page - 1" (page)="onPage($event)" showFirstLastButtons />
      }
    </div>
  `,
  styles: [`
    .admin-content { padding: 24px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; h1 { margin: 0; font-size: 1.8rem; } }
    .search-bar { margin-bottom: 16px; mat-form-field { width: 360px; } }
    .products-table { width: 100%; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .product-thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 6px; }
    .product-name { font-weight: 600; }
    small { color: #999; font-size: .78rem; }
    .discount-price { color: #7c4dff; font-weight: 600; }
    .low-stock { color: #e53935; font-weight: 700; }
    mat-paginator { background: white; }
  `]
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
  total = 0;
  page = 1;
  pageSize = 15;
  loading = true;
  search = '';
  columns = ['image', 'name', 'category', 'price', 'stock', 'featured', 'actions'];

  constructor(
    private productService: ProductService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.productService.getProducts({ search: this.search, page: this.page, pageSize: this.pageSize }).subscribe({
      next: res => {
        if (res.success) { this.products = res.data.items; this.total = res.data.totalCount; }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSearch(event: Event): void {
    this.search = (event.target as HTMLInputElement).value;
    this.page = 1;
    this.load();
  }

  onPage(event: PageEvent): void { this.page = event.pageIndex + 1; this.load(); }

  openDialog(product?: Product): void {
    const ref = this.dialog.open(ProductDialogComponent, { width: '640px', data: { product } });
    ref.afterClosed().subscribe(result => { if (result) this.load(); });
  }

  deleteProduct(p: Product): void {
    if (!confirm(this.transloco.translate('admin.products.confirmDelete', { name: p.name }))) return;
    this.productService.deleteProduct(p.id).subscribe({
      next: res => { if (res.success) { this.snackBar.open(this.transloco.translate('admin.products.productDeleted'), '', { duration: 2000 }); this.load(); } }
    });
  }
}

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatSlideToggleModule,
    MatDialogModule, TranslocoModule
  ],
  template: `
    <h2 mat-dialog-title>{{ (data.product ? 'admin.products.editProduct' : 'admin.products.addProduct') | transloco }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline"><mat-label>{{ 'admin.common.name' | transloco }}</mat-label><input matInput formControlName="name" /><mat-error>{{ 'admin.common.required' | transloco }}</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.sku' | transloco }}</mat-label><input matInput formControlName="sku" /><mat-error>{{ 'admin.common.required' | transloco }}</mat-error></mat-form-field>
        <div class="two-col">
          <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.category' | transloco }}</mat-label>
            <mat-select formControlName="categoryId">
              @for (c of categories; track c.id) { <mat-option [value]="c.id">{{ c.name }}</mat-option> }
            </mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.brand' | transloco }}</mat-label>
            <mat-select formControlName="brandId">
              @for (b of brands; track b.id) { <mat-option [value]="b.id">{{ b.name }}</mat-option> }
            </mat-select></mat-form-field>
        </div>
        <div class="two-col">
          <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.price' | transloco }}</mat-label><input matInput type="number" formControlName="price" /><mat-error>{{ 'admin.common.required' | transloco }}</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.discountPrice' | transloco }}</mat-label><input matInput type="number" formControlName="discountPrice" /></mat-form-field>
        </div>
        <mat-form-field appearance="outline"><mat-label>{{ 'admin.common.description' | transloco }}</mat-label><textarea matInput formControlName="description" rows="3"></textarea></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.mainImageUrl' | transloco }}</mat-label><input matInput formControlName="mainImageUrl" /></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>{{ 'admin.products.initialStock' | transloco }}</mat-label><input matInput type="number" formControlName="stockQuantity" /></mat-form-field>
        <mat-slide-toggle formControlName="isFeatured">{{ 'admin.products.featuredProduct' | transloco }}</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ 'admin.common.cancel' | transloco }}</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid || saving" (click)="save()">
        {{ (saving ? 'admin.common.saving' : 'admin.common.save') | transloco }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.dialog-form { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; } .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }`]
})
export class ProductDialogComponent implements OnInit {
  form: FormGroup;
  categories: any[] = [];
  brands: any[] = [];
  saving = false;
  data = inject(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<ProductDialogComponent>);
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private brandService = inject(BrandService);
  private snackBar = inject(MatSnackBar);
  private transloco = inject(TranslocoService);

  constructor() {
    const p = this.data.product;
    this.form = this.fb.group({
      name: [p?.name || '', Validators.required],
      sku: [p?.sku || '', Validators.required],
      description: [p?.description || ''],
      price: [p?.price || '', [Validators.required, Validators.min(0)]],
      discountPrice: [p?.discountPrice || null],
      mainImageUrl: [p?.mainImageUrl || ''],
      categoryId: [p?.categoryId || null, Validators.required],
      brandId: [p?.brandId || null],
      isFeatured: [p?.isFeatured || false],
      stockQuantity: [p ? null : 0]
    });
  }

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe(r => { if (r.success) this.categories = r.data; });
    this.brandService.getBrands().subscribe(r => { if (r.success) this.brands = r.data; });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const obs: Observable<any> = this.data.product
      ? this.productService.updateProduct(this.data.product.id, this.form.value)
      : this.productService.createProduct(this.form.value);

    obs.subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res.success) { this.snackBar.open(this.transloco.translate('admin.common.saved'), '', { duration: 2000 }); this.dialogRef.close(true); }
      },
      error: (err: any) => { this.saving = false; this.snackBar.open(err.error?.message || this.transloco.translate('admin.common.error'), '', { duration: 3000 }); }
    });
  }
}
