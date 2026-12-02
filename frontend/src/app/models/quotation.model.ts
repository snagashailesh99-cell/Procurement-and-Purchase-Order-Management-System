export type QuotationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface Quotation {
  id: number;
  quotationNumber: string;
  requisitionId: number;
  supplierId: number;
  supplierName: string;
  quotationDate: string;
  validityDate: string;
  quotedAmount: number;
  deliveryDays: number;
  status: QuotationStatus;
  remarks: string | null;
}

export interface QuotationInput {
  quotationNumber: string;
  requisitionId: number;
  supplierId: number;
  quotationDate: string;
  validityDate: string;
  quotedAmount: number;
  deliveryDays: number;
  remarks?: string | null;
}
