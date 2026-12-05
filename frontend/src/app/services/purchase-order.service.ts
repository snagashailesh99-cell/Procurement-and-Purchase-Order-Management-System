import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PurchaseOrder, PurchaseOrderInput } from '../models/purchase-order.model';
import { ListQueryParams } from '../models/supplier.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class PurchaseOrderService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiConfigService);
  private readonly resource = '/purchase-orders';

  getAll(query?: ListQueryParams): Observable<PurchaseOrder[]> {
    return this.http.get<PurchaseOrder[]>(this.api.endpoint(this.resource), {
      params: this.api.buildListParams(query),
    });
  }

  getById(id: number): Observable<PurchaseOrder> {
    return this.http.get<PurchaseOrder>(this.api.endpoint(`${this.resource}/${id}`));
  }

  create(payload: PurchaseOrderInput): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(this.api.endpoint(this.resource), payload);
  }

  update(id: number, payload: PurchaseOrderInput): Observable<PurchaseOrder> {
    return this.http.put<PurchaseOrder>(this.api.endpoint(`${this.resource}/${id}`), payload);
  }

  updateStatus(id: number, status: string): Observable<PurchaseOrder> {
    return this.http.patch<PurchaseOrder>(this.api.endpoint(`${this.resource}/${id}/status`), { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.endpoint(`${this.resource}/${id}`));
  }
}
