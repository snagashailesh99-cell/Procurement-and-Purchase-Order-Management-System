export type SupplierStatus = 'ACTIVE' | 'INACTIVE';

export interface Supplier {
  id: number;
  supplierCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  status: SupplierStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SupplierInput {
  supplierCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

export interface StatusUpdateInput {
  status: string;
}

export interface ListQueryParams {
  q?: string;
  status?: string;
  sort?: string;
  direction?: 'asc' | 'desc';
}
