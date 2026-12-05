import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Quotation, QuotationInput } from '../models/quotation.model';
import { ListQueryParams } from '../models/supplier.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class QuotationService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiConfigService);
  private readonly resource = '/quotations';

  getAll(query?: ListQueryParams): Observable<Quotation[]> {
    return this.http.get<Quotation[]>(this.api.endpoint(this.resource), {
      params: this.api.buildListParams(query),
    });
  }

  getById(id: number): Observable<Quotation> {
    return this.http.get<Quotation>(this.api.endpoint(`${this.resource}/${id}`));
  }

  getByRequisition(requisitionId: number): Observable<Quotation[]> {
    return this.http.get<Quotation[]>(this.api.endpoint(`${this.resource}/by-requisition/${requisitionId}`));
  }

  compare(requisitionId: number): Observable<Quotation[]> {
    return this.http.get<Quotation[]>(this.api.endpoint(`${this.resource}/compare/${requisitionId}`));
  }

  create(payload: QuotationInput): Observable<Quotation> {
    return this.http.post<Quotation>(this.api.endpoint(this.resource), payload);
  }

  update(id: number, payload: QuotationInput): Observable<Quotation> {
    return this.http.put<Quotation>(this.api.endpoint(`${this.resource}/${id}`), payload);
  }

  decide(id: number, action: 'accept' | 'reject'): Observable<Quotation> {
    return this.http.patch<Quotation>(
      this.api.endpoint(`${this.resource}/${id}/decision?action=${action}`),
      {}
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.endpoint(`${this.resource}/${id}`));
  }
}
