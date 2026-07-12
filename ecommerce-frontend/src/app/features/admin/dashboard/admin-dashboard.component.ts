import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AppCurrencyPipe } from '../../../shared/pipes/app-currency.pipe';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  recentOrders: any[];
  lowStockProducts: any[];
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatTableModule, LoadingComponent, TranslocoModule, AppCurrencyPipe],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>{{ 'admin.dashboard.title' | transloco }}</h1>
        <p class="sub">{{ 'admin.dashboard.welcome' | transloco }}</p>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <!-- Stats Cards -->
        <div class="stats-grid">
          <div class="stat-card revenue">
            <div class="stat-icon"><mat-icon>attach_money</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalRevenue | appCurrency }}</p>
              <p class="stat-label">{{ 'admin.dashboard.totalRevenue' | transloco }}</p>
            </div>
          </div>
          <div class="stat-card orders">
            <div class="stat-icon"><mat-icon>receipt_long</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalOrders }}</p>
              <p class="stat-label">{{ 'admin.dashboard.totalOrders' | transloco }}</p>
            </div>
          </div>
          <div class="stat-card products">
            <div class="stat-icon"><mat-icon>inventory_2</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalProducts }}</p>
              <p class="stat-label">{{ 'admin.dashboard.products' | transloco }}</p>
            </div>
          </div>
          <div class="stat-card customers">
            <div class="stat-icon"><mat-icon>people</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalCustomers }}</p>
              <p class="stat-label">{{ 'admin.dashboard.customers' | transloco }}</p>
            </div>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="quick-links">
          <a mat-raised-button color="primary" routerLink="/admin/products">
            <mat-icon>inventory_2</mat-icon> {{ 'admin.dashboard.manageProducts' | transloco }}
          </a>
          <a mat-raised-button routerLink="/admin/orders">
            <mat-icon>receipt_long</mat-icon> {{ 'admin.dashboard.viewOrders' | transloco }}
          </a>
          <a mat-raised-button routerLink="/admin/categories">
            <mat-icon>category</mat-icon> {{ 'admin.dashboard.categories' | transloco }}
          </a>
          <a mat-raised-button routerLink="/admin/users">
            <mat-icon>people</mat-icon> {{ 'admin.dashboard.customers' | transloco }}
          </a>
        </div>

        <div class="dashboard-grid">
          <!-- Recent Orders -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>{{ 'admin.dashboard.recentOrders' | transloco }}</h3>
              <a mat-button routerLink="/admin/orders">{{ 'admin.dashboard.viewAll' | transloco }}</a>
            </div>
            <table mat-table [dataSource]="stats?.recentOrders || []" class="w-full">
              <ng-container matColumnDef="orderNumber">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.dashboard.order' | transloco }}</th>
                <td mat-cell *matCellDef="let o">{{ o.orderNumber }}</td>
              </ng-container>
              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.customer' | transloco }}</th>
                <td mat-cell *matCellDef="let o">{{ o.customerName }}</td>
              </ng-container>
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.total' | transloco }}</th>
                <td mat-cell *matCellDef="let o">{{ o.totalAmount | appCurrency }}</td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.status' | transloco }}</th>
                <td mat-cell *matCellDef="let o">
                  <span class="status-badge status-{{o.status}}">{{ getStatusLabel(o.status) }}</span>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="['orderNumber','customer','total','status']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['orderNumber','customer','total','status']"></tr>
            </table>
          </div>

          <!-- Low Stock -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>{{ 'admin.dashboard.lowStockAlert' | transloco }}</h3>
              <a mat-button routerLink="/admin/products">{{ 'admin.dashboard.viewProducts' | transloco }}</a>
            </div>
            @for (p of stats?.lowStockProducts || []; track p.id) {
              <div class="low-stock-item">
                <span class="low-stock-name">{{ p.name }}</span>
                <span class="low-stock-qty" [class.critical]="p.quantity < 5">
                  {{ 'admin.dashboard.left' | transloco: { count: p.quantity } }}
                </span>
              </div>
            }
            @if ((stats?.lowStockProducts || []).length === 0) {
              <p class="no-alerts">{{ 'admin.dashboard.wellStocked' | transloco }}</p>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-content { padding: 24px; }
    .page-header h1 { margin: 0 0 4px; font-size: 1.8rem; }
    .sub { color: #777; margin: 0 0 32px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); } }
    .stat-card { background: white; border-radius: 12px; padding: 20px; display: flex; gap: 16px; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .stat-icon { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; mat-icon { font-size: 1.8rem; width: 1.8rem; height: 1.8rem; color: white; } }
    .revenue .stat-icon { background: linear-gradient(135deg, #7c4dff, #5c35c9); }
    .orders .stat-icon { background: linear-gradient(135deg, #42a5f5, #1565c0); }
    .products .stat-icon { background: linear-gradient(135deg, #26c6da, #00838f); }
    .customers .stat-icon { background: linear-gradient(135deg, #66bb6a, #2e7d32); }
    .stat-value { font-size: 1.6rem; font-weight: 700; margin: 0 0 4px; }
    .stat-label { color: #777; font-size: .85rem; margin: 0; }
    .quick-links { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 24px; }
    .dashboard-grid { display: grid; grid-template-columns: 1fr 360px; gap: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .dashboard-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; h3 { margin: 0; } }
    .w-full { width: 100%; }
    .status-badge { padding: 2px 10px; border-radius: 12px; font-size: .78rem; font-weight: 600; }
    .status-1 { background: #fff9c4; color: #f57f17; }
    .status-2 { background: #e3f2fd; color: #1565c0; }
    .status-3 { background: #e8eaf6; color: #283593; }
    .status-4 { background: #e0f2f1; color: #00695c; }
    .status-5 { background: #e8f5e9; color: #2e7d32; }
    .status-6 { background: #ffebee; color: #c62828; }
    .low-stock-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
    .low-stock-name { color: #333; }
    .low-stock-qty { font-weight: 600; color: #f57c00; &.critical { color: #c62828; } }
    .no-alerts { color: #4caf50; text-align: center; padding: 20px 0; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;

  constructor(private http: HttpClient, private transloco: TranslocoService) {}

  ngOnInit(): void {
    this.http.get<any>(`${environment.apiUrl}/dashboard`).subscribe({
      next: res => { if (res.success) this.stats = res.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getStatusLabel(status: number): string {
    const keys: Record<number, string> = { 1: 'pending', 2: 'confirmed', 3: 'processing', 4: 'shipped', 5: 'delivered', 6: 'cancelled', 7: 'refunded' };
    const key = keys[status];
    return key ? this.transloco.translate('orderStatus.' + key) : this.transloco.translate('admin.common.unknown');
  }
}
