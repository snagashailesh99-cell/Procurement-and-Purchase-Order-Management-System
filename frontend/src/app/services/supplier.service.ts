import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ListQueryParams,
  StatusUpdateInput,
  Supplier,
  SupplierInput,
  SupplierStatus,
} from '../models/supplier.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiConfigService);
  private readonly resource = '/suppliers';

  getAll(query?: ListQueryParams): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(this.api.endpoint(this.resource), {
      params: this.api.buildListParams(query),
    });
  }

  getById(id: number): Observable<Supplier> {
    return this.http.get<Supplier>(this.api.endpoint(`${this.resource}/${id}`));
  }

  create(payload: SupplierInput): Observable<Supplier> {
    return this.http.post<Supplier>(this.api.endpoint(this.resource), payload);
  }

  update(id: number, payload: SupplierInput): Observable<Supplier> {
    return this.http.put<Supplier>(this.api.endpoint(`${this.resource}/${id}`), payload);
  }

  updateStatus(id: number, status: SupplierStatus): Observable<Supplier> {
    const body: StatusUpdateInput = { status };
    return this.http.patch<Supplier>(this.api.endpoint(`${this.resource}/${id}/status`), body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.endpoint(`${this.resource}/${id}`));
  }
}
