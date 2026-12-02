# Purchasing workflow

This workflow uses the five persistent entities only. A requisition represents one product and quantity. The specification supplied in the task does not prescribe every transition, so these defaults are used and should be confirmed by the project team.

1. Create an active supplier and product.
2. Create a requisition in `DRAFT`. Edit only while draft; submit it to `SUBMITTED`.
3. Approve or reject submitted requisitions. Only `APPROVED` requisitions accept quotations.
4. Capture multiple supplier quotations for an approved requisition. Compare endpoint sorts amount ascending then delivery days; it does not choose automatically.
5. A user may reject a pending quotation or accept one valid pending quotation from an active supplier. The transaction marks other pending quotations for that requisition `REJECTED`.
6. Generate one purchase order from the accepted quotation. Supplier, requisition, and total amount come from that quotation; amount is not accepted from the client. If no delivery date is supplied, it is order date plus quoted delivery days.
7. Track the order through the transitions below.

## Permitted transitions

- Requisition: `DRAFT -> SUBMITTED | CANCELLED`; `SUBMITTED -> APPROVED | REJECTED | CANCELLED`; `APPROVED -> CANCELLED` only before quotations exist. Rejected/cancelled are terminal.
- Quotation: `PENDING -> ACCEPTED | REJECTED`; accept requires validity not expired and prevents a second accepted quotation/order. Other pending quotations are rejected on acceptance. Expired quotations cannot be accepted. `EXPIRED` is currently a representable terminal status; no automatic expiry job is used.
- Purchase order: `DRAFT -> APPROVED | CANCELLED`; `APPROVED -> ISSUED | CANCELLED`; `ISSUED -> PARTIALLY_RECEIVED | RECEIVED | CANCELLED`; `PARTIALLY_RECEIVED -> RECEIVED`. Received/cancelled are terminal.

Only draft requisitions, pending quotations, and draft orders can be edited or deleted. The existing schema enforces one order per requisition and per accepted quotation. A cancelled order remains in history and still occupies the order slot for that requisition. Foreign-key constraints prevent deleting referenced suppliers/products/requisitions/quotations. Supplier deactivation and product `active=false` are preferred to deletion after use. There is no login or actor/role check; status endpoints represent business workflow actions only.
