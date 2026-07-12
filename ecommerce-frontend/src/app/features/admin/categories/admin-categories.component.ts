import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { Observable } from 'rxjs';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule,
    MatSnackBarModule, MatTooltipModule, LoadingComponent, TranslocoModule
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>{{ 'admin.categories.title' | transloco }}</h1>
        <button mat-raised-button color="primary" (click)="startAdd()">
          <mat-icon>add</mat-icon> {{ 'admin.categories.addCategory' | transloco }}
        </button>
      </div>

      @if (showForm) {
        <div class="form-card">
          <h3>{{ (editingId ? 'admin.categories.editCategory' : 'admin.categories.newCategory') | transloco }}</h3>
          <form [formGroup]="form" (ngSubmit)="save()" class="inline-form">
            <mat-form-field appearance="outline">
              <mat-label>{{ 'admin.common.name' | transloco }}</mat-label>
              <input matInput formControlName="name" />
              <mat-error>{{ 'admin.common.required' | transloco }}</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>{{ 'admin.common.description' | transloco }}</mat-label>
              <input matInput formControlName="description" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>{{ 'admin.categories.imageUrl' | transloco }}</mat-label>
              <input matInput formControlName="imageUrl" />
            </mat-form-field>
            <mat-slide-toggle formControlName="isActive">{{ 'admin.common.active' | transloco }}</mat-slide-toggle>
            <div class="form-actions">
              <button mat-button type="button" (click)="cancelForm()">{{ 'admin.common.cancel' | transloco }}</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving">
                {{ (saving ? 'admin.common.saving' : 'admin.common.save') | transloco }}
              </button>
            </div>
          </form>
        </div>
      }

      @if (loading) {
        <app-loading />
      } @else {
        <table mat-table [dataSource]="categories" class="data-table">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.name' | transloco }}</th>
            <td mat-cell *matCellDef="let c"><strong>{{ c.name }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.description' | transloco }}</th>
            <td mat-cell *matCellDef="let c">{{ c.description || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="products">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.categories.products' | transloco }}</th>
            <td mat-cell *matCellDef="let c">{{ c.productCount || 0 }}</td>
          </ng-container>
          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.active' | transloco }}</th>
            <td mat-cell *matCellDef="let c"><mat-icon [color]="c.isActive ? 'primary' : ''">{{ c.isActive ? 'check_circle' : 'cancel' }}</mat-icon></td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.actions' | transloco }}</th>
            <td mat-cell *matCellDef="let c">
              <button mat-icon-button color="primary" [matTooltip]="'admin.common.edit' | transloco" (click)="startEdit(c)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" [matTooltip]="'admin.common.delete' | transloco" (click)="delete(c)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      }
    </div>
  `,
  styles: [`
    .admin-content { padding: 24px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; h1 { margin: 0; font-size: 1.8rem; } }
    .form-card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,.06); h3 { margin: 0 0 16px; } }
    .inline-form { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 12px; align-items: center; }
    .form-actions { display: flex; gap: 8px; }
    .data-table { width: 100%; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
  `]
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = true;
  showForm = false;
  saving = false;
  editingId: number | null = null;
  form: FormGroup;
  columns = ['name', 'description', 'products', 'active', 'actions'];

  constructor(private categoryService: CategoryService, private fb: FormBuilder, private snackBar: MatSnackBar, private transloco: TranslocoService) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      imageUrl: [''],
      isActive: [true]
    });
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.categoryService.getCategories(false).subscribe({
      next: res => { if (res.success) this.categories = res.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  startAdd(): void { this.editingId = null; this.form.reset({ isActive: true }); this.showForm = true; }
  startEdit(c: Category): void { this.editingId = c.id; this.form.patchValue(c); this.showForm = true; }
  cancelForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const obs: Observable<any> = this.editingId
      ? this.categoryService.updateCategory(this.editingId, this.form.value)
      : this.categoryService.createCategory(this.form.value);
    obs.subscribe({
      next: res => {
        this.saving = false;
        if (res.success) { this.snackBar.open(this.transloco.translate('admin.common.saved'), '', { duration: 2000 }); this.showForm = false; this.load(); }
      },
      error: () => { this.saving = false; this.snackBar.open(this.transloco.translate('admin.common.errorSaving'), '', { duration: 3000 }); }
    });
  }

  delete(c: Category): void {
    if (!confirm(this.transloco.translate('admin.categories.confirmDelete', { name: c.name }))) return;
    this.categoryService.deleteCategory(c.id).subscribe({
      next: res => { if (res.success) { this.snackBar.open(this.transloco.translate('admin.common.deleted'), '', { duration: 2000 }); this.load(); } }
    });
  }
}
