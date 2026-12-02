export interface Product {
  id: number;
  sku: string;
  productName: string;
  description: string | null;
  unit: string;
  standardPrice: number;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProductInput {
  sku: string;
  productName: string;
  description: string | null;
  unit: string;
  standardPrice: number;
  active: boolean;
}
