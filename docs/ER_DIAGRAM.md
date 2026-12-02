# Entity relationships

```mermaid
erDiagram
  SUPPLIER ||--o{ QUOTATION : submits
  SUPPLIER ||--o{ PURCHASE_ORDER : receives
  PRODUCT ||--o{ PURCHASE_REQUISITION : requested_for
  PURCHASE_REQUISITION ||--o{ QUOTATION : receives
  PURCHASE_REQUISITION ||--o| PURCHASE_ORDER : fulfilled_by
  QUOTATION ||--o| PURCHASE_ORDER : source_for
```

Each requisition refers to one product; a product can appear in many requisitions. A requisition can have many supplier quotations but at most one purchase order. Each purchase order records exactly one accepted quotation and its supplier. No line-item or dashboard table is added.
