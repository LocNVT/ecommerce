import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Brand } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class BrandService {
  private readonly baseUrl = `${environment.apiUrl}/brands`;

  constructor(private http: HttpClient) {}

  getBrands(activeOnly = true): Observable<ApiResponse<Brand[]>> {
    return this.http.get<ApiResponse<Brand[]>>(`${this.baseUrl}?activeOnly=${activeOnly}`);
  }

  createBrand(brand: any): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(this.baseUrl, brand);
  }

  updateBrand(id: number, brand: any): Observable<ApiResponse<boolean>> {
    return this.http.put<ApiResponse<boolean>>(`${this.baseUrl}/${id}`, brand);
  }

  deleteBrand(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/${id}`);
  }
}
