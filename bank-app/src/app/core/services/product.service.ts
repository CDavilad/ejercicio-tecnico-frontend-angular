import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  Product,
  ProductsResponse,
  ProductCreateResponse,
  ProductUpdateResponse,
  ProductDeleteResponse,
} from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http
      .get<ProductsResponse>(this.baseUrl)
      .pipe(map((res) => res.data));
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  create(product: Product): Observable<ProductCreateResponse> {
    return this.http.post<ProductCreateResponse>(this.baseUrl, product);
  }

  update(
    id: string,
    product: Omit<Product, 'id'>
  ): Observable<ProductUpdateResponse> {
    return this.http.put<ProductUpdateResponse>(
      `${this.baseUrl}/${id}`,
      product
    );
  }

  delete(id: string): Observable<ProductDeleteResponse> {
    return this.http.delete<ProductDeleteResponse>(`${this.baseUrl}/${id}`);
  }

  verifyId(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/verification/${id}`);
  }
}
