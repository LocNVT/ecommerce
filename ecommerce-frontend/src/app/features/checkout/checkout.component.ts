import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { OrderService } from '../../core/services/order.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Cart } from '../../core/models/cart.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatStepperModule, MatDividerModule,
    MatSnackBarModule, MatProgressSpinnerModule, LoadingComponent
  ],
  template: `
    <div class="container checkout-container">
      <div class="page-header">
        <h1>Checkout</h1>
      </div>

      @if (loadingCart) {
        <app-loading />
      } @else {
        <div class="checkout-layout">
          <div class="checkout-form">
            <mat-stepper orientation="vertical" [linear]="true" #stepper>
              <!-- Step 1: Shipping -->
              <mat-step [stepControl]="shippingForm" label="Shipping Address">
                <form [formGroup]="shippingForm">
                  <div class="name-row">
                    <mat-form-field appearance="outline">
                      <mat-label>First Name</mat-label>
                      <input matInput formControlName="firstName" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Last Name</mat-label>
                      <input matInput formControlName="lastName" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                  </div>
                  <mat-form-field appearance="outline">
                    <mat-label>Email</mat-label>
                    <input matInput type="email" formControlName="email" />
                    <mat-error>Valid email required</mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Phone</mat-label>
                    <input matInput formControlName="phone" />
                    <mat-error>Required</mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Address</mat-label>
                    <input matInput formControlName="address" />
                    <mat-error>Required</mat-error>
                  </mat-form-field>
                  <div class="name-row">
                    <mat-form-field appearance="outline">
                      <mat-label>City</mat-label>
                      <input matInput formControlName="city" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>State</mat-label>
                      <input matInput formControlName="state" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                  </div>
                  <div class="name-row">
                    <mat-form-field appearance="outline">
                      <mat-label>ZIP Code</mat-label>
                      <input matInput formControlName="zipCode" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Country</mat-label>
                      <input matInput formControlName="country" />
                      <mat-error>Required</mat-error>
                    </mat-form-field>
                  </div>
                  <div class="step-actions">
                    <button mat-raised-button color="primary" matStepperNext type="button">
                      Continue <mat-icon>arrow_forward</mat-icon>
                    </button>
                  </div>
                </form>
              </mat-step>

              <!-- Step 2: Review & Place Order -->
              <mat-step label="Review Order">
                <div class="order-review">
                  <h3>Order Items</h3>
                  @for (item of cart?.items || []; track item.id) {
                    <div class="review-item">
                      <img [src]="item.productImageUrl || 'https://via.placeholder.com/50'" class="review-img" />
                      <div class="review-details">
                        <p class="review-name">{{ item.productName }}</p>
                        <p class="review-qty">Qty: {{ item.quantity }}</p>
                      </div>
                      <span class="review-total">{{ item.lineTotal | currency }}</span>
                    </div>
                  }

                  <mat-form-field appearance="outline" class="full-width" style="margin-top: 16px;">
                    <mat-label>Order Notes (optional)</mat-label>
                    <textarea matInput [formControl]="notesControl" rows="3"></textarea>
                  </mat-form-field>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious><mat-icon>arrow_back</mat-icon> Back</button>
                    <button mat-raised-button color="primary" [disabled]="placing" (click)="placeOrder()">
                      @if (placing) { <mat-spinner diameter="20" /> } @else { <ng-container>Place Order <mat-icon>check</mat-icon></ng-container> }
                    </button>
                  </div>
                </div>
              </mat-step>
            </mat-stepper>
          </div>

          <!-- Order Summary Sidebar -->
          <div class="order-summary">
            <h3>Order Summary</h3>
            <mat-divider />
            @for (item of cart?.items || []; track item.id) {
              <div class="summary-item">
                <span>{{ item.productName }} × {{ item.quantity }}</span>
                <span>{{ item.lineTotal | currency }}</span>
              </div>
            }
            <mat-divider />
            <div class="summary-row">
              <span>Subtotal</span>
              <span>{{ cart?.subTotal | currency }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span>{{ (cart?.subTotal || 0) >= 50 ? 'Free' : '$9.99' }}</span>
            </div>
            <div class="summary-row">
              <span>Tax (8%)</span>
              <span>{{ (cart?.subTotal || 0) * 0.08 | currency }}</span>
            </div>
            <mat-divider />
            <div class="summary-row total">
              <span>Total</span>
              <span>{{ ((cart?.subTotal || 0) + ((cart?.subTotal || 0) >= 50 ? 0 : 9.99) + (cart?.subTotal || 0) * 0.08) | currency }}</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-container { padding: 32px 24px 64px; }
    .checkout-layout { display: grid; grid-template-columns: 1fr 340px; gap: 32px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    .checkout-form { background: white; border-radius: 12px; padding: 24px; }
    form { display: flex; flex-direction: column; gap: 8px; }
    .name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .step-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; }
    .order-review { padding-top: 16px; }
    .review-item { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
    .review-img { width: 50px; height: 50px; object-fit: cover; border-radius: 6px; }
    .review-details { flex: 1; .review-name { font-weight: 600; margin: 0; font-size: .9rem; } .review-qty { color: #777; margin: 0; font-size: .8rem; } }
    .review-total { font-weight: 600; }
    .order-summary { background: white; border-radius: 12px; padding: 24px; height: fit-content; position: sticky; top: 80px; }
    .order-summary h3 { margin: 0 0 16px; }
    .summary-item { display: flex; justify-content: space-between; padding: 8px 0; font-size: .9rem; color: #555; }
    .summary-row { display: flex; justify-content: space-between; padding: 10px 0; }
    .summary-row.total { font-weight: 700; font-size: 1.1rem; }
    mat-divider { margin: 8px 0; }
    .full-width { width: 100%; }
  `]
})
export class CheckoutComponent implements OnInit {
  shippingForm: FormGroup;
  notesControl = new FormControl('');
  cart: Cart | null = null;
  loadingCart = true;
  placing = false;

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    const user = this.authService.currentUser();
    this.shippingForm = this.fb.group({
      firstName: [user?.firstName || '', Validators.required],
      lastName: [user?.lastName || '', Validators.required],
      email: [user?.email || '', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['US', Validators.required]
    });
  }

  ngOnInit(): void {
    this.cartService.getCart().subscribe({
      next: res => {
        if (res.success) this.cart = res.data;
        this.loadingCart = false;
      },
      error: () => this.loadingCart = false
    });
  }

  placeOrder(): void {
    if (!this.cart || this.cart.items.length === 0) {
      this.snackBar.open('Your cart is empty', '', { duration: 3000 });
      return;
    }
    this.placing = true;
    const { firstName, lastName, email, phone, address, city, state, zipCode, country } = this.shippingForm.value;
    const request = {
      firstName, lastName, email, phone, address, city, state, zipCode, country,
      notes: this.notesControl.value || undefined,
      items: this.cart.items.map(i => ({ productId: i.productId, quantity: i.quantity }))
    };

    this.orderService.placeOrder(request).subscribe({
      next: res => {
        this.placing = false;
        if (res.success) {
          this.snackBar.open('Order placed successfully!', '', { duration: 3000, panelClass: 'snack-success' });
          this.router.navigate(['/orders', res.data]);
        }
      },
      error: err => {
        this.placing = false;
        this.snackBar.open(err.error?.message || 'Failed to place order', '', { duration: 3000, panelClass: 'snack-error' });
      }
    });
  }
}
