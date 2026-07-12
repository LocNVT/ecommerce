import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { UserService } from '../../../core/services/user.service';
import { TranslocoModule } from '@jsverse/transloco';

interface AdminUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
  orderCount?: number;
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatPaginatorModule, MatChipsModule, LoadingComponent,
    TranslocoModule
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>{{ 'admin.users.title' | transloco }}</h1>
      </div>

      <div class="search-bar">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'admin.users.searchPlaceholder' | transloco }}</mat-label>
          <input matInput (input)="onSearch($event)" />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <table mat-table [dataSource]="filteredUsers" class="data-table">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.name' | transloco }}</th>
            <td mat-cell *matCellDef="let u">
              <div class="user-cell">
                <div class="avatar">{{ u.firstName[0] }}{{ u.lastName[0] }}</div>
                <span>{{ u.firstName }} {{ u.lastName }}</span>
              </div>
            </td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.users.email' | transloco }}</th>
            <td mat-cell *matCellDef="let u">{{ u.email }}</td>
          </ng-container>
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.users.role' | transloco }}</th>
            <td mat-cell *matCellDef="let u">
              <span class="role-badge" [class.admin-role]="u.role === 'Admin'">{{ u.role }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="orders">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.users.orders' | transloco }}</th>
            <td mat-cell *matCellDef="let u">{{ u.orderCount || 0 }}</td>
          </ng-container>
          <ng-container matColumnDef="joined">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.users.joined' | transloco }}</th>
            <td mat-cell *matCellDef="let u">{{ u.createdAt | date:'mediumDate' }}</td>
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
    .data-table { width: 100%; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .user-cell { display: flex; align-items: center; gap: 12px; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #7c4dff, #5c35c9); color: white; display: flex; align-items: center; justify-content: center; font-size: .85rem; font-weight: 700; flex-shrink: 0; }
    .role-badge { padding: 2px 10px; border-radius: 12px; font-size: .78rem; font-weight: 600; background: #e8f5e9; color: #2e7d32; }
    .role-badge.admin-role { background: #ede7f6; color: #4527a0; }
    mat-paginator { background: white; }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: AdminUser[] = [];
  filteredUsers: AdminUser[] = [];
  total = 0;
  page = 1;
  pageSize = 20;
  loading = true;
  columns = ['name', 'email', 'role', 'orders', 'joined'];

  constructor(private userService: UserService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.userService.getUsers(this.page, this.pageSize).subscribe({
      next: res => {
        if (res.success) {
          this.users = res.data.items || res.data;
          this.filteredUsers = this.users;
          this.total = res.data.totalCount || this.users.length;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSearch(event: Event): void {
    const q = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredUsers = this.users.filter(u =>
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  }

  onPage(event: PageEvent): void { this.page = event.pageIndex + 1; this.load(); }
}
