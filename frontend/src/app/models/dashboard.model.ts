import { PurchaseOrder, PurchaseOrderStatus } from './purchase-order.model';
import { QuotationStatus } from './quotation.model';
import { Requisition, RequisitionStatus } from './requisition.model';

export interface DashboardSummary {
  suppliers: {
    total: number;
    active: number;
  };
  products: {
    total: number;
    active: number;
  };
  requisitions: {
    total: number;
    open: number;
    byStatus: Record<RequisitionStatus, number>;
    recent: Requisition[];
  };
  quotations: {
    total: number;
    awaitingReview: number;
    accepted: number;
    byStatus: Record<QuotationStatus, number>;
  };
  purchaseOrders: {
    total: number;
    open: number;
    byStatus: Record<PurchaseOrderStatus, number>;
    totalValue: number;
    upcomingDeliveries: number;
    delayedDeliveries: number;
    recent: PurchaseOrder[];
  };
}
