import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Requisition, RequisitionInput } from '../models/requisition.model';
import { ListQueryParams } from '../models/supplier.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class RequisitionService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiConfigService);
  private readonly resource = '/requisitions';

  getAll(query?: ListQueryParams): Observable<Requisition[]> {
    return this.http.get<Requisition[]>(this.api.endpoint(this.resource), {
      params: this.api.buildListParams(query),
    });
  }

  getById(id: number): Observable<Requisition> {
    return this.http.get<Requisition>(this.api.endpoint(`${this.resource}/${id}`));
  }

  create(payload: RequisitionInput): Observable<Requisition> {
    return this.http.post<Requisition>(this.api.endpoint(this.resource), payload);
  }

  update(id: number, payload: RequisitionInput): Observable<Requisition> {
    return this.http.put<Requisition>(this.api.endpoint(`${this.resource}/${id}`), payload);
  }

  updateStatus(id: number, status: string): Observable<Requisition> {
    return this.http.patch<Requisition>(this.api.endpoint(`${this.resource}/${id}/status`), { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.endpoint(`${this.resource}/${id}`));
  }
}
