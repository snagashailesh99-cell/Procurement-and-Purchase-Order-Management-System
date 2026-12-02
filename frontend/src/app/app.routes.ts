import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { SupplierListComponent } from './features/suppliers/supplier-list.component';
import { SupplierFormComponent } from './features/suppliers/supplier-form.component';
import { SupplierDetailComponent } from './features/suppliers/supplier-detail.component';
import { ProductListComponent } from './features/products/product-list.component';
import { ProductFormComponent } from './features/products/product-form.component';
import { ProductDetailComponent } from './features/products/product-detail.component';
import { RequisitionsPlaceholderComponent } from './features/requisitions/requisitions-placeholder.component';
import { QuotationsPlaceholderComponent } from './features/quotations/quotations-placeholder.component';
import { PurchaseOrdersPlaceholderComponent } from './features/purchase-orders/purchase-orders-placeholder.component';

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
    component: RequisitionsPlaceholderComponent,
    title: 'Requisitions | ProcureFlow',
  },
  {
    path: 'quotations',
    component: QuotationsPlaceholderComponent,
    title: 'Quotations | ProcureFlow',
  },
  {
    path: 'purchase-orders',
    component: PurchaseOrdersPlaceholderComponent,
    title: 'Purchase Orders | ProcureFlow',
  },
  { path: '**', redirectTo: 'dashboard' },
];
