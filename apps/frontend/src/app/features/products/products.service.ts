import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { PaginatedProducts, Product, ProductPayload } from '../../core/models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  constructor(private readonly api: ApiService) {}

  list(page = 1, pageSize = 20): Observable<PaginatedProducts> {
    return this.api.get<PaginatedProducts>(`/products?page=${page}&page_size=${pageSize}`);
  }

  listAll(): Observable<Product[]> {
    return this.api.get<Product[]>('/products/all');
  }

  get(id: number): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`);
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.api.post<Product>('/products', payload);
  }

  update(id: number, payload: ProductPayload): Observable<Product> {
    return this.api.put<Product>(`/products/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/products/${id}`);
  }
}
