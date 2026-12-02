# REST API contract

Base URL: `http://localhost:8080/api`. JSON content type. IDs are numeric database IDs; dates use ISO `YYYY-MM-DD`; money is decimal with at most two fractional digits. CORS allows `http://localhost:4200`.

## Supplier

`GET /suppliers`, `GET /suppliers/{id}`, `POST /suppliers`, `PUT /suppliers/{id}`, `PATCH /suppliers/{id}/status`, `DELETE /suppliers/{id}`.

Create/update body: `{"supplierCode":"SUP-100","companyName":"Acme Supply","contactPerson":"A. Rao","email":"sales@example.com","phone":"+1-555-0100","address":"1 Main St","city":"Bengaluru"}`. Required fields are nonblank; lengths follow the schema, email must be valid. Status patch: `{"status":"INACTIVE"}` (`ACTIVE|INACTIVE`).

## Product

`GET /products`, `GET /products/{id}`, `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}`.

Body: `{"sku":"SKU-100","productName":"Printer Paper","description":"A4","unit":"REAM","standardPrice":350.00,"active":true}`. SKU/name/unit are required; price is nonnegative with up to two decimal places. Referenced products cannot be deleted; mark inactive instead.

## Requisition

`GET /requisitions`, `GET /requisitions/{id}`, `POST /requisitions`, `PUT /requisitions/{id}`, `PATCH /requisitions/{id}/status`, `DELETE /requisitions/{id}`.

Body: `{"requestNumber":"REQ-100","requestDate":"2026-11-30","department":"IT","requestedBy":"Sam Lee","requiredDate":"2026-12-20","productId":1,"quantity":2,"estimatedPrice":130000.00,"remarks":"Replacement"}`. All fields except remarks are required; quantity positive, estimate nonnegative, product must be active, requiredDate cannot precede requestDate. Status patch body: `{"status":"SUBMITTED"}`. Values: `DRAFT|SUBMITTED|APPROVED|REJECTED|CANCELLED`.

## Quotation

`GET /quotations`, `GET /quotations/{id}`, `GET /quotations/by-requisition/{requisitionId}`, `GET /quotations/compare/{requisitionId}`, `POST /quotations`, `PUT /quotations/{id}`, `PATCH /quotations/{id}/decision?action=accept`, `DELETE /quotations/{id}`.

Body: `{"quotationNumber":"Q-100","requisitionId":1,"supplierId":1,"quotationDate":"2026-11-30","validityDate":"2026-12-20","quotedAmount":125000.00,"deliveryDays":10,"remarks":"Delivery included"}`. Requisition must be approved; supplier active; amount nonnegative; delivery days positive; validityDate not before quotationDate. Statuses: `PENDING|ACCEPTED|REJECTED|EXPIRED`. Compare returns quotation records sorted by amount then delivery days and does not auto-select.

## Purchase order

`GET /purchase-orders`, `GET /purchase-orders/{id}`, `POST /purchase-orders`, `PUT /purchase-orders/{id}`, `PATCH /purchase-orders/{id}/status`, `DELETE /purchase-orders/{id}`.

Create body: `{"poNumber":"PO-100","quotationId":1,"orderDate":"2026-11-30","expectedDeliveryDate":"2026-12-10","remarks":"Approved purchase"}`. Only accepted quotation can generate an order. One order per requisition. Supplier, requisition, and total amount are derived from quotation; omitted delivery date is orderDate + deliveryDays. Status patch body: `{"status":"APPROVED"}`. Values: `DRAFT|APPROVED|ISSUED|PARTIALLY_RECEIVED|RECEIVED|CANCELLED`.

## Dashboard

`GET /dashboard/summary` returns supplier/product totals and active counts, requisition and quotation counts by status, recent requisitions, purchase-order counts by status, open count, total order value, upcoming/delayed delivery counts, and recent orders. The sum includes all order statuses. Upcoming means due from today through 30 days; delayed means before today; received and cancelled orders are excluded.

Example response shape:

```json
{"suppliers":{"total":3,"active":2},"products":{"total":3,"active":3},"requisitions":{"total":2,"byStatus":{"DRAFT":0,"SUBMITTED":1,"APPROVED":1,"REJECTED":0,"CANCELLED":0},"recent":[]},"quotations":{"total":1,"awaitingReview":0,"accepted":1,"byStatus":{"PENDING":0,"ACCEPTED":1,"REJECTED":0,"EXPIRED":0}},"purchaseOrders":{"total":1,"open":1,"byStatus":{"DRAFT":0,"APPROVED":0,"ISSUED":1,"PARTIALLY_RECEIVED":0,"RECEIVED":0,"CANCELLED":0},"totalValue":52500.00,"upcomingDeliveries":1,"delayedDeliveries":0,"recent":[]}}
```

Entity responses use the corresponding request fields plus numeric `id`, associated IDs/names, `status`, and timestamps where available. For example, supplier creation returns `{"id":1,"supplierCode":"SUP-100","companyName":"Acme Supply","contactPerson":"A. Rao","email":"sales@example.com","phone":"+1-555-0100","address":"1 Main St","city":"Bengaluru","status":"ACTIVE","createdAt":null,"updatedAt":null}` (database timestamps are populated after insert; drivers may require a reload before appearing in this response).

Allowed status transitions: requisitions `DRAFT -> SUBMITTED|CANCELLED`, `SUBMITTED -> APPROVED|REJECTED|CANCELLED`, `APPROVED -> CANCELLED`; quotations `PENDING -> ACCEPTED|REJECTED` (other pending quotations are rejected when one is accepted); orders `DRAFT -> APPROVED|CANCELLED`, `APPROVED -> ISSUED|CANCELLED`, `ISSUED -> PARTIALLY_RECEIVED|RECEIVED|CANCELLED`, `PARTIALLY_RECEIVED -> RECEIVED`. See `WORKFLOW.md` for guards and terminal states.

## Responses and errors

Create returns 201 and the created object; reads/updates/status actions return 200; deletes return 204. Missing records return 404. Bean validation and malformed status/date rules return 400. Duplicate IDs, invalid workflow transitions, and protected deletion return 409. Error JSON includes `timestamp`, `status`, `error`, and `message`; validation adds `fieldErrors`. Example: `{"timestamp":"2026-11-30T00:00:00Z","status":409,"error":"Conflict","message":"Only draft requisitions can be edited"}`.

Dates are checked for relative ordering, not against today's date except quotation acceptance expiry. No authentication is implemented. All entity collection routes accept optional `q` (case-insensitive match), `status` (exact status; products accept `ACTIVE` or `INACTIVE`), `sort` (a response field name), and `direction=asc|desc`. Search checks identifying/name fields. Unsupported sort fields return 400. Defaults are supplier/product name ascending and transaction date descending. Pagination is not implemented.
