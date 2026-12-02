import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';
import { environment } from '../../environments/environment';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch dashboard summary', () => {
    service.getSummary().subscribe((res) => {
      expect(res.suppliers.total).toBe(3);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/dashboard/summary`);
    expect(req.request.method).toBe('GET');
    req.flush({
      suppliers: { total: 3, active: 2 },
      products: { total: 3, active: 3 },
      requisitions: { total: 0, open: 0, byStatus: {}, recent: [] },
      quotations: { total: 0, awaitingReview: 0, accepted: 0, byStatus: {} },
      purchaseOrders: {
        total: 0,
        open: 0,
        byStatus: {},
        totalValue: 0,
        upcomingDeliveries: 0,
        delayedDeliveries: 0,
        recent: [],
      },
    });
  });
});
