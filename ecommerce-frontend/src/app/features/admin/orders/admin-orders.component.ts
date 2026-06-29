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
import { Order, OrderStatusLabels } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatFormFieldModule, MatPaginatorModule,
    MatSnackBarModule, MatDialogModule, MatTooltipModule, LoadingComponent
  ],
  template: `
    <div class="admin-content">
      <div class="page-header">
        <h1>Orders</h1>
        <mat-form-field appearance="outline" class="status-filter">
          <mat-label>Filter by Status</mat-label>
          <mat-select [(value)]="filterStatus" (selectionChange)="load()">
            <mat-option [value]="null">All Orders</mat-option>
            @for (s of statusOptions; track s.value) {
              <mat-option [value]="s.value">{{ s.label }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      @if (loading) {
        <app-loading />
      } @else {
        <table mat-table [dataSource]="orders" class="orders-table">
          <ng-container matColumnDef="orderNumber">
            <th mat-header-cell *matHeaderCellDef>Order #</th>
            <td mat-cell *matCellDef="let o"><strong>{{ o.orderNumber }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>Customer</th>
            <td mat-cell *matCellDef="let o">{{ o.customerName }}</td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let o">{{ o.createdAt | date:'mediumDate' }}</td>
          </ng-container>
          <ng-container matColumnDef="items">
            <th mat-header-cell *matHeaderCellDef>Items</th>
            <td mat-cell *matCellDef="let o">{{ o.itemCount }}</td>
          </ng-container>
          <ng-container matColumnDef="total">
            <th mat-header-cell *matHeaderCellDef>Total</th>
            <td mat-cell *matCellDef="let o">{{ o.totalAmount | currency }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let o">
              <mat-select [value]="o.status" (selectionChange)="updateStatus(o, $event.value)" class="status-select">
                @for (s of statusOptions; track s.value) {
                  <mat-option [value]="s.value">{{ s.label }}</mat-option>
                }
              </mat-select>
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
  columns = ['orderNumber', 'customer', 'date', 'items', 'total', 'status'];
  statusOptions = [
    { value: 1, label: 'Pending' }, { value: 2, label: 'Confirmed' }, { value: 3, label: 'Processing' },
    { value: 4, label: 'Shipped' }, { value: 5, label: 'Delivered' }, { value: 6, label: 'Cancelled' }, { value: 7, label: 'Refunded' }
  ];

  constructor(private orderService: OrderService, private snackBar: MatSnackBar) {}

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

  updateStatus(order: Order, newStatus: number): void {
    this.orderService.updateStatus(order.id, newStatus).subscribe({
      next: res => {
        if (res.success) {
          order.status = newStatus;
          this.snackBar.open('Status updated', '', { duration: 2000, panelClass: 'snack-success' });
        }
      },
      error: err => this.snackBar.open(err.error?.message || 'Failed', '', { duration: 3000 })
    });
  }
}
