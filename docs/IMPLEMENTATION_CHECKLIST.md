# Implementation checklist

- [x] Inspect repository, runtime, baseline entities and SQL.
- [x] Fetch origin/main and create backend-transactions from the same commit; preserve working changes.
- [x] Audit baseline and record missing foundations.
- [x] Update Java target and add Maven bootstrap wrapper scripts.
- [x] Align five entities and schema to the provided requirements.
- [x] Add all five repositories, API DTO validation, service logic, controllers, error handling, and CORS.
- [x] Add supplier/product/requisition/quotation/order/dashboard endpoints.
- [x] Add coherent sample records, API/DB/workflow/handover docs, and Postman collection.
- [x] Add request validation and H2-backed end-to-end API tests.
- [x] Validate Postman collection JSON and run `git diff --check`.
- [x] Run JDK 21 Maven test suite (3 tests passed, 0 failures/errors).
- [x] Verify live MySQL APIs, persistence, validation, CORS and dashboard by HTTP.
- [ ] Capture requested screenshots.
- [ ] Review implementation with instructor/team, then request approval before commit/push.
