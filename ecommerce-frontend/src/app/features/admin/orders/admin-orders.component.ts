import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus, OrderStatusKeys, allowedNextStatuses } from '../../../core/models/order.model';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AppCurrencyPipe } from '../../../shared/pipes/app-currency.pipe';

const ACTION_KEYS: Record<number, string> = {
  [OrderStatus.Confirmed]: 'admin.orders.actionConfirm',
  [OrderStatus.Processing]: 'admin.orders.actionProcess',
  [OrderStatus.Shipped]: 'admin.orders.actionShip',
  [OrderStatus.Delivered]: 'admin.orders.actionDeliver',
  [OrderStatus.Cancelled]: 'admin.orders.actionCancel',
  [OrderStatus.Refunded]: 'admin.orders.actionRefund'
};

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatFormFieldModule, MatPaginatorModule,
    MatSnackBarModule, MatDialogModule, MatTooltipModule, LoadingComponent,
    TranslocoModule, AppCurrencyPipe
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>{{ 'admin.orders.title' | transloco }}</h1>
        <mat-form-field appearance="outline" class="status-filter">
          <mat-label>{{ 'admin.orders.filterByStatus' | transloco }}</mat-label>
          <mat-select [(value)]="filterStatus" (selectionChange)="load()">
            <mat-option [value]="null">{{ 'admin.orders.allOrders' | transloco }}</mat-option>
            @for (s of statusOptions; track s.value) {
              <mat-option [value]="s.value">{{ ('orderStatus.' + s.key) | transloco }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <table mat-table [dataSource]="orders" class="orders-table">
          <ng-container matColumnDef="orderNumber">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.orders.orderNumber' | transloco }}</th>
            <td mat-cell *matCellDef="let o"><strong>{{ o.orderNumber }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.customer' | transloco }}</th>
            <td mat-cell *matCellDef="let o">{{ o.customerName }}</td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.orders.date' | transloco }}</th>
            <td mat-cell *matCellDef="let o">{{ o.createdAt | date:'mediumDate' }}</td>
          </ng-container>
          <ng-container matColumnDef="items">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.orders.items' | transloco }}</th>
            <td mat-cell *matCellDef="let o">{{ o.itemCount }}</td>
          </ng-container>
          <ng-container matColumnDef="total">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.total' | transloco }}</th>
            <td mat-cell *matCellDef="let o">{{ o.totalAmount | appCurrency }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.status' | transloco }}</th>
            <td mat-cell *matCellDef="let o">
              <span class="status-badge">{{ ('orderStatus.' + statusKey(o.status)) | transloco }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="nextActions">
            <th mat-header-cell *matHeaderCellDef>{{ 'admin.common.actions' | transloco }}</th>
            <td mat-cell *matCellDef="let o">
              <div class="action-buttons">
                @for (next of nextStatuses(o.status); track next) {
                  <button mat-stroked-button
                    [color]="next === cancelledStatus ? 'warn' : 'primary'"
                    (click)="updateStatus(o, next)">
                    {{ actionKey(next) | transloco }}
                  </button>
                }
              </div>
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
    .status-filter { width: 200px; }
    .orders-table { width: 100%; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .status-select { width: 160px; font-size: .85rem; }
    .status-badge { font-size: .85rem; font-weight: 600; }
    .action-buttons { display: flex; gap: 8px; flex-wrap: wrap; }
    mat-paginator { background: white; }
  `]
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  total = 0;
  page = 1;
  pageSize = 20;
  loading = true;
  filterStatus: number | null = null;
  columns = ['orderNumber', 'customer', 'date', 'items', 'total', 'status', 'nextActions'];
  statusOptions = [
    { value: 1, key: 'pending' }, { value: 2, key: 'confirmed' }, { value: 3, key: 'processing' },
    { value: 4, key: 'shipped' }, { value: 5, key: 'delivered' }, { value: 6, key: 'cancelled' }, { value: 7, key: 'refunded' }
  ];
  cancelledStatus = OrderStatus.Cancelled;

  constructor(private orderService: OrderService, private snackBar: MatSnackBar, private transloco: TranslocoService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.orderService.getOrders(this.page, this.pageSize).subscribe({
      next: res => {
        if (res.success) { this.orders = res.data.items; this.total = res.data.totalCount; }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onPage(event: PageEvent): void { this.page = event.pageIndex + 1; this.load(); }

  statusKey(status: number): string { return OrderStatusKeys[status] ?? 'pending'; }
  nextStatuses(status: number): OrderStatus[] { return allowedNextStatuses(status); }
  actionKey(status: number): string { return ACTION_KEYS[status] ?? 'admin.orders.actionConfirm'; }

  updateStatus(order: Order, newStatus: number): void {
    this.orderService.updateStatus(order.id, newStatus).subscribe({
      next: res => {
        if (res.success) {
          order.status = newStatus;
          this.snackBar.open(this.transloco.translate('admin.orders.statusUpdated'), '', { duration: 2000, panelClass: 'snack-success' });
        }
      },
      error: err => this.snackBar.open(
        err.error?.message || this.transloco.translate('admin.orders.invalidTransition'),
        '', { duration: 3000 })
    });
  }
}
