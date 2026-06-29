import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Cart, LocalCartItem } from '../models/cart.model';

const CART_STORAGE_KEY = 'local_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly baseUrl = `${environment.apiUrl}/cart`;
  cartCount = signal<number>(0);

  constructor(private http: HttpClient) {
    this.updateLocalCartCount();
  }

  getCart(): Observable<ApiResponse<Cart>> {
    return this.http.get<ApiResponse<Cart>>(this.baseUrl).pipe(
      tap(res => { if (res.success) this.cartCount.set(res.data.items.length); })
    );
  }

  addItem(productId: number, quantity: number): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(`${this.baseUrl}/items`, { productId, quantity }).pipe(
      tap(() => this.cartCount.update(n => n + 1))
    );
  }

  updateItem(cartItemId: number, quantity: number): Observable<ApiResponse<boolean>> {
    return this.http.put<ApiResponse<boolean>>(`${this.baseUrl}/items/${cartItemId}`, { quantity });
  }

  removeItem(cartItemId: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/items/${cartItemId}`).pipe(
      tap(() => this.cartCount.update(n => Math.max(0, n - 1)))
    );
  }

  // Local cart for unauthenticated users
  getLocalCart(): LocalCartItem[] {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  addToLocalCart(item: LocalCartItem): void {
    const cart = this.getLocalCart();
    const existing = cart.find(i => i.productId === item.productId);
    if (existing) existing.quantity += item.quantity;
    else cart.push(item);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    this.updateLocalCartCount();
  }

  removeFromLocalCart(productId: number): void {
    const cart = this.getLocalCart().filter(i => i.productId !== productId);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    this.updateLocalCartCount();
  }

  clearLocalCart(): void {
    localStorage.removeItem(CART_STORAGE_KEY);
    this.cartCount.set(0);
  }

  private updateLocalCartCount(): void {
    this.cartCount.set(this.getLocalCart().length);
  }
}
