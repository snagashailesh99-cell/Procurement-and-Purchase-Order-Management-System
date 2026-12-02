import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { environment } from '../../environments/environment';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create a product via POST', () => {
    const payload = {
      sku: 'SKU-100',
      productName: 'Printer Paper',
      description: 'A4',
      unit: 'REAM',
      standardPrice: 350,
      active: true,
    };
    service.create(payload).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/products`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 1, ...payload, createdAt: null, updatedAt: null });
  });

  it('should delete a product via DELETE', () => {
    service.delete(3).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/products/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
