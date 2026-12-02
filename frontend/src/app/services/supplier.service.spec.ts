import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SupplierService } from './supplier.service';
import { environment } from '../../environments/environment';

describe('SupplierService', () => {
  let service: SupplierService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SupplierService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch suppliers with query params', () => {
    service.getAll({ q: 'acme', status: 'ACTIVE', sort: 'companyName', direction: 'asc' }).subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/suppliers` &&
        r.params.get('q') === 'acme' &&
        r.params.get('status') === 'ACTIVE' &&
        r.params.get('sort') === 'companyName' &&
        r.params.get('direction') === 'asc'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should patch supplier status', () => {
    service.updateStatus(5, 'INACTIVE').subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/suppliers/5/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'INACTIVE' });
    req.flush({});
  });
});
