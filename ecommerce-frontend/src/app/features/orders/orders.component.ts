import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { AppCurrencyPipe } from '../../shared/pipes/app-currency.pipe';
import { OrderService } from '../../core/services/order.service';
import { Order, OrderStatus, OrderStatusKeys } from '../../core/models/order.model';
import { PagedResult } from '../../core/models/api-response.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatTableModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatPaginatorModule, MatSnackBarModule, LoadingComponent,
    TranslocoModule, AppCurrencyPipe
  ],
  template: `
    <div class="container" style="padding: 32px 24px;">
      <div class="page-header">
        <h1>{{ 'orders.title' | transloco }}</h1>
      </div>

      @if (loading) {
        <app-loading />
      } @else if (orders.length === 0) {
        <div class="empty-state">
          <mat-icon>receipt_long</mat-icon>
          <h3>{{ 'orders.emptyTitle' | transloco }}</h3>
          <p>{{ 'orders.emptyMessage' | transloco }}</p>
          <a mat-raised-button color="primary" routerLink="/products">{{ 'orders.shopNow' | transloco }}</a>
        </div>
      } @else {
        <div class="orders-list">
          @for (order of orders; track order.id) {
            <div class="order-card">
              <div class="order-header">
                <div>
                  <h3 class="order-number">{{ order.orderNumber }}</h3>
                  <p class="order-date">{{ order.createdAt | date:'mediumDate' }}</p>
                </div>
                <div class="order-status">
                  <span class="status-badge" [class]="'status-' + order.status">
                    {{ ('orderStatus.' + orderStatusKey(order.status)) | transloco }}
                  </span>
                </div>
              </div>
              <div class="order-body">
                <div class="order-meta">
                  <span><mat-icon>inventory_2</mat-icon> {{ order.itemCount }} {{ 'orders.items' | transloco }}</span>
                  <span><mat-icon>payments</mat-icon> {{ order.totalAmount | appCurrency }}</span>
                </div>
                <div class="order-actions">
                  @if (order.status === pendingStatus) {
                    <button mat-stroked-button color="warn" (click)="cancelOrder(order)">
                      {{ 'orders.cancelOrder' | transloco }}
                    </button>
                  }
                  <a mat-button color="primary" [routerLink]="['/orders', order.id]">
                    {{ 'orders.viewDetails' | transloco }} <mat-icon>arrow_forward</mat-icon>
                  </a>
                </div>
              </div>
            </div>
          }
        </div>

        <mat-paginator
          [length]="pagedResult?.totalCount || 0"
          [pageSize]="10"
          [pageIndex]="page - 1"
          (page)="onPageChange($event)"
          showFirstLastButtons />
      }
    </div>
  `,
  styles: [`
    .orders-list { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }
    .order-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .order-number { margin: 0; font-size: 1rem; font-weight: 700; }
    .order-date { color: #777; margin: 4px 0 0; font-size: .85rem; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: .8rem; font-weight: 600; }
    .status-1 { background: #fff9c4; color: #f57f17; }
    .status-2 { background: #e3f2fd; color: #1565c0; }
    .status-3 { background: #e8eaf6; color: #283593; }
    .status-4 { background: #e0f2f1; color: #00695c; }
    .status-5 { background: #e8f5e9; color: #2e7d32; }
    .status-6 { background: #ffebee; color: #c62828; }
    .status-7 { background: #f3e5f5; color: #6a1b9a; }
    .order-body { display: flex; justify-content: space-between; align-items: center; }
    .order-actions { display: flex; align-items: center; gap: 8px; }
    .order-meta { display: flex; gap: 20px; color: #555; font-size: .9rem; span { display: flex; align-items: center; gap: 4px; } mat-icon { font-size: 1.1rem; } }
    .empty-state { text-align: center; padding: 80px 24px; mat-icon { font-size: 4rem; width: 4rem; height: 4rem; color: #ddd; } }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  pagedResult: PagedResult<Order> | null = null;
  loading = true;
  page = 1;
  pendingStatus = OrderStatus.Pending;

  constructor(
    private orderService: OrderService,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void { this.loadOrders(); }

  loadOrders(): void {
    this.loading = true;
    this.orderService.getOrders(this.page).subscribe({
      next: res => {
        if (res.success) { this.orders = res.data.items; this.pagedResult = res.data; }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onPageChange(event: PageEvent): void { this.page = event.pageIndex + 1; this.loadOrders(); }

  orderStatusKey(status: number): string {
    return OrderStatusKeys[status] ?? 'pending';
  }

  cancelOrder(order: Order): void {
    if (!confirm(this.transloco.translate('orders.cancelConfirm'))) return;
    this.orderService.cancelOrder(order.id).subscribe({
      next: res => {
        if (res.success) {
          order.status = OrderStatus.Cancelled;
          this.snackBar.open(this.transloco.translate('orders.cancelSuccess'), '', { duration: 2000, panelClass: 'snack-success' });
        }
      },
      error: err => this.snackBar.open(
        err.error?.message || this.transloco.translate('orders.cancelFailed'),
        '', { duration: 3000, panelClass: 'snack-error' })
    });
  }
}
