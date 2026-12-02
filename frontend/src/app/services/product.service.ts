import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductInput } from '../models/product.model';
import { ListQueryParams } from '../models/supplier.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiConfigService);
  private readonly resource = '/products';

  getAll(query?: ListQueryParams): Observable<Product[]> {
    return this.http.get<Product[]>(this.api.endpoint(this.resource), {
      params: this.api.buildListParams(query),
    });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(this.api.endpoint(`${this.resource}/${id}`));
  }

  create(payload: ProductInput): Observable<Product> {
    return this.http.post<Product>(this.api.endpoint(this.resource), payload);
  }

  update(id: number, payload: ProductInput): Observable<Product> {
    return this.http.put<Product>(this.api.endpoint(`${this.resource}/${id}`), payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.endpoint(`${this.resource}/${id}`));
  }
}
