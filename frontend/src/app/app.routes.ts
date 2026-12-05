import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { SupplierListComponent } from './features/suppliers/supplier-list.component';
import { SupplierFormComponent } from './features/suppliers/supplier-form.component';
import { SupplierDetailComponent } from './features/suppliers/supplier-detail.component';
import { ProductListComponent } from './features/products/product-list.component';
import { ProductFormComponent } from './features/products/product-form.component';
import { ProductDetailComponent } from './features/products/product-detail.component';
import { RequisitionListComponent } from './features/requisitions/requisition-list.component';
import { RequisitionFormComponent } from './features/requisitions/requisition-form.component';
import { RequisitionDetailComponent } from './features/requisitions/requisition-detail.component';
import { QuotationListComponent } from './features/quotations/quotation-list.component';
import { QuotationFormComponent } from './features/quotations/quotation-form.component';
import { QuotationDetailComponent } from './features/quotations/quotation-detail.component';
import { PurchaseOrderListComponent } from './features/purchase-orders/purchase-order-list.component';
import { PurchaseOrderFormComponent } from './features/purchase-orders/purchase-order-form.component';
import { PurchaseOrderDetailComponent } from './features/purchase-orders/purchase-order-detail.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: 'Dashboard | ProcureFlow' },
  {
    path: 'suppliers',
    children: [
      { path: '', component: SupplierListComponent, title: 'Suppliers | ProcureFlow' },
      { path: 'new', component: SupplierFormComponent, title: 'New Supplier | ProcureFlow' },
      { path: ':id', component: SupplierDetailComponent, title: 'Supplier Details | ProcureFlow' },
      { path: ':id/edit', component: SupplierFormComponent, title: 'Edit Supplier | ProcureFlow' },
    ],
  },
  {
    path: 'products',
    children: [
      { path: '', component: ProductListComponent, title: 'Products | ProcureFlow' },
      { path: 'new', component: ProductFormComponent, title: 'New Product | ProcureFlow' },
      { path: ':id', component: ProductDetailComponent, title: 'Product Details | ProcureFlow' },
      { path: ':id/edit', component: ProductFormComponent, title: 'Edit Product | ProcureFlow' },
    ],
  },
  {
    path: 'requisitions',
    children: [
      { path: '', component: RequisitionListComponent, title: 'Requisitions | ProcureFlow' },
      { path: 'new', component: RequisitionFormComponent, title: 'New Requisition | ProcureFlow' },
      { path: ':id', component: RequisitionDetailComponent, title: 'Requisition Details | ProcureFlow' },
      { path: ':id/edit', component: RequisitionFormComponent, title: 'Edit Requisition | ProcureFlow' },
    ],
  },
  {
    path: 'quotations',
    children: [
      { path: '', component: QuotationListComponent, title: 'Quotations | ProcureFlow' },
      { path: 'new', component: QuotationFormComponent, title: 'New Quotation | ProcureFlow' },
      { path: ':id', component: QuotationDetailComponent, title: 'Quotation Details | ProcureFlow' },
      { path: ':id/edit', component: QuotationFormComponent, title: 'Edit Quotation | ProcureFlow' },
    ],
  },
  {
    path: 'purchase-orders',
    children: [
      { path: '', component: PurchaseOrderListComponent, title: 'Purchase Orders | ProcureFlow' },
      { path: 'new', component: PurchaseOrderFormComponent, title: 'New Purchase Order | ProcureFlow' },
      { path: ':id', component: PurchaseOrderDetailComponent, title: 'Purchase Order Details | ProcureFlow' },
      { path: ':id/edit', component: PurchaseOrderFormComponent, title: 'Edit Purchase Order | ProcureFlow' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
