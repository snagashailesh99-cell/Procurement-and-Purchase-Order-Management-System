import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ListQueryParams } from '../models/supplier.model';

@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  readonly baseUrl = environment.apiBaseUrl;

  endpoint(path: string): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.baseUrl}${normalizedPath}`;
  }

  buildListParams(query?: ListQueryParams): HttpParams {
    let params = new HttpParams();
    if (!query) {
      return params;
    }
    if (query.q?.trim()) {
      params = params.set('q', query.q.trim());
    }
    if (query.status?.trim()) {
      params = params.set('status', query.status.trim());
    }
    if (query.sort?.trim()) {
      params = params.set('sort', query.sort.trim());
    }
    if (query.direction) {
      params = params.set('direction', query.direction);
    }
    return params;
  }
}
