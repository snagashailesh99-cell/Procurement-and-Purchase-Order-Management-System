export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'APPROVED'
  | 'ISSUED'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED'
  | 'CANCELLED';

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  requisitionId: number;
  quotationId: number;
  orderDate: string;
  expectedDeliveryDate: string;
  totalAmount: number;
  status: PurchaseOrderStatus;
  remarks: string | null;
}

export interface PurchaseOrderInput {
  poNumber: string;
  quotationId: number;
  orderDate: string;
  expectedDeliveryDate?: string | null;
  remarks?: string | null;
}
