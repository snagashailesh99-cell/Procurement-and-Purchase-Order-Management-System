# Member 3 handover

## Implemented

Supplier/product CRUD, requisition, quotation, purchase-order workflow endpoints and dashboard summary are represented in code. The API contract, database setup, workflow assumptions, ER diagram, Postman collection, and verification limitations are documented alongside.

## Local startup

Install JDK 21, start MySQL 8, execute `database/schema.sql` and `database/sample-data.sql`, set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in PowerShell, then run `cd backend; .\mvnw.cmd spring-boot:run`. Never add real credentials to `.env.example` or Git.

## For Members 1 and 2

1. Pull the reviewed `backend-transactions` branch after it is published and merged/approved by the team.
2. Set up local MySQL and environment variables as in `DATABASE_SETUP.md`.
3. Start the API and import `docs/postman/Procurement-Management-System.postman_collection.json`.
4. Use `API_CONTRACT.md` for request and response fields and `WORKFLOW.md` for valid action ordering.
5. Configure Angular `HttpClient` base URL as `http://localhost:8080/api`; browser origin `http://localhost:4200` is allowed.

## Verification and remaining work

Java 21 Maven tests pass (3 tests, 0 failures/errors). Live MySQL HTTP tests passed for supplier/product CRUD, transaction workflow, validation, referential deletion guards, CORS, and dashboard. See `BACKEND_TEST_REPORT.md`. The current live database contains clearly labeled `QA-WF-*` workflow records; the supplier and product used by that workflow were deactivated, while referenced transaction rows remain protected. Capture the requested screenshots and review the documented default workflow assumptions with the instructor/team. No commit or push has been made.
