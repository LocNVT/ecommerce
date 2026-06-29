import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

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
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatTableModule, LoadingComponent],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>Dashboard</h1>
        <p class="sub">Welcome to the admin panel</p>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <!-- Stats Cards -->
        <div class="stats-grid">
          <div class="stat-card revenue">
            <div class="stat-icon"><mat-icon>attach_money</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalRevenue | currency }}</p>
              <p class="stat-label">Total Revenue</p>
            </div>
          </div>
          <div class="stat-card orders">
            <div class="stat-icon"><mat-icon>receipt_long</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalOrders }}</p>
              <p class="stat-label">Total Orders</p>
            </div>
          </div>
          <div class="stat-card products">
            <div class="stat-icon"><mat-icon>inventory_2</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalProducts }}</p>
              <p class="stat-label">Products</p>
            </div>
          </div>
          <div class="stat-card customers">
            <div class="stat-icon"><mat-icon>people</mat-icon></div>
            <div class="stat-info">
              <p class="stat-value">{{ stats?.totalCustomers }}</p>
              <p class="stat-label">Customers</p>
            </div>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="quick-links">
          <a mat-raised-button color="primary" routerLink="/admin/products">
            <mat-icon>inventory_2</mat-icon> Manage Products
          </a>
          <a mat-raised-button routerLink="/admin/orders">
            <mat-icon>receipt_long</mat-icon> View Orders
          </a>
          <a mat-raised-button routerLink="/admin/categories">
            <mat-icon>category</mat-icon> Categories
          </a>
          <a mat-raised-button routerLink="/admin/users">
            <mat-icon>people</mat-icon> Customers
          </a>
        </div>

        <div class="dashboard-grid">
          <!-- Recent Orders -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Recent Orders</h3>
              <a mat-button routerLink="/admin/orders">View All</a>
            </div>
            <table mat-table [dataSource]="stats?.recentOrders || []" class="w-full">
              <ng-container matColumnDef="orderNumber">
                <th mat-header-cell *matHeaderCellDef>Order</th>
                <td mat-cell *matCellDef="let o">{{ o.orderNumber }}</td>
              </ng-container>
              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef>Customer</th>
                <td mat-cell *matCellDef="let o">{{ o.customerName }}</td>
              </ng-container>
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>Total</th>
                <td mat-cell *matCellDef="let o">{{ o.totalAmount | currency }}</td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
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
              <h3>Low Stock Alert</h3>
              <a mat-button routerLink="/admin/products">View Products</a>
            </div>
            @for (p of stats?.lowStockProducts || []; track p.id) {
              <div class="low-stock-item">
                <span class="low-stock-name">{{ p.name }}</span>
                <span class="low-stock-qty" [class.critical]="p.quantity < 5">
                  {{ p.quantity }} left
                </span>
              </div>
            }
            @if ((stats?.lowStockProducts || []).length === 0) {
              <p class="no-alerts">All products are well stocked!</p>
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

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any>(`${environment.apiUrl}/dashboard`).subscribe({
      next: res => { if (res.success) this.stats = res.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getStatusLabel(status: number): string {
    const labels: Record<number, string> = { 1: 'Pending', 2: 'Confirmed', 3: 'Processing', 4: 'Shipped', 5: 'Delivered', 6: 'Cancelled' };
    return labels[status] || 'Unknown';
  }
}
