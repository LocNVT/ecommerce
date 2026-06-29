import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { OrderService } from '../../core/services/order.service';
import { Order, OrderStatusLabels } from '../../core/models/order.model';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatDividerModule, LoadingComponent],
  template: `
    <div class="container" style="padding: 32px 24px;">
      <a mat-button routerLink="/orders"><mat-icon>arrow_back</mat-icon> Back to Orders</a>

      @if (loading) {
        <app-loading />
      } @else if (order) {
        <div class="order-detail">
          <div class="order-detail-header">
            <div>
              <h1>Order #{{ order.orderNumber }}</h1>
              <p class="order-date">Placed on {{ order.createdAt | date:'longDate' }}</p>
            </div>
            <span class="status-badge" [class]="'status-' + order.status">
              {{ orderStatusLabel(order.status) }}
            </span>
          </div>

          <div class="detail-grid">
            <!-- Items -->
            <div class="detail-card">
              <h3>Order Items</h3>
              <mat-divider />
              @for (item of order.items; track item.id) {
                <div class="item-row">
                  <img [src]="item.productImageUrl || 'https://via.placeholder.com/64'" class="item-thumb" />
                  <div class="item-info">
                    <p class="item-name">{{ item.productName }}</p>
                    <p class="item-sku">SKU: {{ item.productSku }}</p>
                    <p class="item-unit-price">{{ item.unitPrice | currency }} × {{ item.quantity }}</p>
                  </div>
                  <span class="item-total">{{ item.totalPrice | currency }}</span>
                </div>
              }
            </div>

            <!-- Shipping -->
            <div class="detail-card">
              <h3>Shipping Address</h3>
              <mat-divider />
              <div class="address-info">
                <p><strong>{{ order.shippingAddress.firstName }} {{ order.shippingAddress.lastName }}</strong></p>
                <p>{{ order.shippingAddress.address }}</p>
                <p>{{ order.shippingAddress.city }}, {{ order.shippingAddress.state }} {{ order.shippingAddress.zipCode }}</p>
                <p>{{ order.shippingAddress.country }}</p>
                <p>📧 {{ order.shippingAddress.email }}</p>
                <p>📞 {{ order.shippingAddress.phone }}</p>
              </div>

              <h3 style="margin-top: 24px;">Payment Summary</h3>
              <mat-divider />
              <div class="summary-rows">
                <div class="sum-row"><span>Subtotal</span><span>{{ order.subTotal | currency }}</span></div>
                <div class="sum-row"><span>Shipping</span><span>{{ order.shippingAmount | currency }}</span></div>
                <div class="sum-row"><span>Tax</span><span>{{ order.taxAmount | currency }}</span></div>
                @if (order.discountAmount > 0) {
                  <div class="sum-row discount"><span>Discount</span><span>-{{ order.discountAmount | currency }}</span></div>
                }
                <mat-divider />
                <div class="sum-row total"><span>Total</span><span>{{ order.totalAmount | currency }}</span></div>
              </div>

              @if (order.notes) {
                <div class="notes-section">
                  <h4>Notes</h4>
                  <p>{{ order.notes }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .order-detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin: 16px 0 32px; }
    .order-detail-header h1 { margin: 0 0 4px; font-size: 1.8rem; }
    .order-date { color: #777; margin: 0; }
    .status-badge { padding: 6px 16px; border-radius: 20px; font-size: .9rem; font-weight: 600; }
    .status-1 { background: #fff9c4; color: #f57f17; }
    .status-2 { background: #e3f2fd; color: #1565c0; }
    .status-3 { background: #e8eaf6; color: #283593; }
    .status-4 { background: #e0f2f1; color: #00695c; }
    .status-5 { background: #e8f5e9; color: #2e7d32; }
    .status-6 { background: #ffebee; color: #c62828; }
    .detail-grid { display: grid; grid-template-columns: 1fr 360px; gap: 24px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .detail-card { background: white; border-radius: 12px; padding: 24px; h3 { margin: 0 0 12px; } }
    .item-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
    .item-thumb { width: 64px; height: 64px; object-fit: cover; border-radius: 8px; }
    .item-info { flex: 1; .item-name { font-weight: 600; margin: 0 0 4px; } .item-sku, .item-unit-price { color: #777; font-size: .85rem; margin: 0; } }
    .item-total { font-weight: 700; }
    .address-info p { margin: 4px 0; color: #444; }
    .summary-rows { padding: 8px 0; }
    .sum-row { display: flex; justify-content: space-between; padding: 8px 0; }
    .sum-row.total { font-weight: 700; font-size: 1.1rem; }
    .sum-row.discount { color: #2e7d32; }
    .notes-section { margin-top: 16px; background: #f9f9f9; border-radius: 8px; padding: 12px; h4 { margin: 0 0 8px; } p { margin: 0; color: #555; } }
    mat-divider { margin: 8px 0; }
  `]
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  loading = true;

  constructor(private route: ActivatedRoute, private orderService: OrderService) {}

  ngOnInit(): void {
    const id = +this.route.snapshot.params['id'];
    this.orderService.getOrder(id).subscribe({
      next: res => { if (res.success) this.order = res.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  orderStatusLabel(status: number): string { return OrderStatusLabels[status] || 'Unknown'; }
}
