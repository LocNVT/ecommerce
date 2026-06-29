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

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule,
    MatSnackBarModule, MatTooltipModule, LoadingComponent
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>Categories</h1>
        <button mat-raised-button color="primary" (click)="startAdd()">
          <mat-icon>add</mat-icon> Add Category
        </button>
      </div>

      @if (showForm) {
        <div class="form-card">
          <h3>{{ editingId ? 'Edit Category' : 'New Category' }}</h3>
          <form [formGroup]="form" (ngSubmit)="save()" class="inline-form">
            <mat-form-field appearance="outline">
              <mat-label>Name</mat-label>
              <input matInput formControlName="name" />
              <mat-error>Required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Description</mat-label>
              <input matInput formControlName="description" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Image URL</mat-label>
              <input matInput formControlName="imageUrl" />
            </mat-form-field>
            <mat-slide-toggle formControlName="isActive">Active</mat-slide-toggle>
            <div class="form-actions">
              <button mat-button type="button" (click)="cancelForm()">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving">
                {{ saving ? 'Saving...' : 'Save' }}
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
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let c"><strong>{{ c.name }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let c">{{ c.description || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="products">
            <th mat-header-cell *matHeaderCellDef>Products</th>
            <td mat-cell *matCellDef="let c">{{ c.productCount || 0 }}</td>
          </ng-container>
          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>Active</th>
            <td mat-cell *matCellDef="let c"><mat-icon [color]="c.isActive ? 'primary' : ''">{{ c.isActive ? 'check_circle' : 'cancel' }}</mat-icon></td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let c">
              <button mat-icon-button color="primary" matTooltip="Edit" (click)="startEdit(c)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" matTooltip="Delete" (click)="delete(c)"><mat-icon>delete</mat-icon></button>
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

  constructor(private categoryService: CategoryService, private fb: FormBuilder, private snackBar: MatSnackBar) {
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
        if (res.success) { this.snackBar.open('Saved!', '', { duration: 2000 }); this.showForm = false; this.load(); }
      },
      error: () => { this.saving = false; this.snackBar.open('Error saving', '', { duration: 3000 }); }
    });
  }

  delete(c: Category): void {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    this.categoryService.deleteCategory(c.id).subscribe({
      next: res => { if (res.success) { this.snackBar.open('Deleted', '', { duration: 2000 }); this.load(); } }
    });
  }
}
