export type RequisitionStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface Requisition {
  id: number;
  requestNumber: string;
  requestDate: string;
  department: string;
  requestedBy: string;
  requiredDate: string;
  productId: number;
  productName: string;
  quantity: number;
  estimatedPrice: number;
  status: RequisitionStatus;
  remarks: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface RequisitionInput {
  requestNumber: string;
  requestDate: string;
  department: string;
  requestedBy: string;
  requiredDate: string;
  productId: number;
  quantity: number;
  estimatedPrice: number;
  remarks?: string | null;
}
