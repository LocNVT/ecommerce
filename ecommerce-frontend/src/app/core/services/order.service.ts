import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { Order, PlaceOrderRequest } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  getOrders(page = 1, pageSize = 10, status?: number): Observable<ApiResponse<PagedResult<Order>>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());
    if (status !== undefined) params = params.set('status', status.toString());
    return this.http.get<ApiResponse<PagedResult<Order>>>(this.baseUrl, { params });
  }

  getOrder(id: number): Observable<ApiResponse<Order>> {
    return this.http.get<ApiResponse<Order>>(`${this.baseUrl}/${id}`);
  }

  placeOrder(request: PlaceOrderRequest): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(this.baseUrl, request);
  }

  updateStatus(id: number, status: number): Observable<ApiResponse<boolean>> {
    return this.http.patch<ApiResponse<boolean>>(`${this.baseUrl}/${id}/status`, { status });
  }

  cancelOrder(id: number): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(`${this.baseUrl}/${id}/cancel`, {});
  }
}
