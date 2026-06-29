import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Address } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getAddresses(): Observable<ApiResponse<Address[]>> {
    return this.http.get<ApiResponse<Address[]>>(`${this.api}/addresses`);
  }

  addAddress(address: Partial<Address>): Observable<ApiResponse<Address>> {
    return this.http.post<ApiResponse<Address>>(`${this.api}/addresses`, address);
  }

  updateProfile(data: { firstName: string; lastName: string; phone?: string }): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.api}/profile`, data);
  }

  changePassword(currentPassword: string, newPassword: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>('/api/auth/change-password', { currentPassword, newPassword });
  }

  getUsers(page = 1, pageSize = 20): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.api}?page=${page}&pageSize=${pageSize}`);
  }
}
