# Procurement and Purchase Order Management System

Spring Boot REST backend and MySQL database for supplier/product setup and the purchasing workflow. The backend is in `backend/`, SQL scripts are in `database/`, and API and handover material is in `docs/`.

## Requirements

- JDK 21 (the project targets Java 21)
- Maven 3.9+ or a working Maven Wrapper
- MySQL 8.x
- Postman (optional)

The project targets Java 21. The checked-in wrapper scripts bootstrap Maven 3.9.11 on first use; network access to Maven Central is required for that initial bootstrap and dependency resolution.

## Database setup

In MySQL Workbench, open and execute `database/schema.sql`, then `database/sample-data.sql`, then `database/verification.sql`. These scripts create the five domain tables and coherent example records. They use `CREATE TABLE IF NOT EXISTS`; they do not migrate an older incompatible schema. Back up an existing database and use a reviewed migration before applying this schema to data already in use.

Set credentials in the PowerShell terminal that will launch the API. The password prompt hides input and keeps the value in this terminal and its child processes.

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/procurement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = Read-Host 'MySQL username'
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'MySQL password' -AsSecureString)).Password
```

## Run

```powershell
cd backend
# Use the installed JDK directory if JAVA_HOME points elsewhere.
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.13.1'
.\mvnw.cmd -v
.\mvnw.cmd spring-boot:run
```

When Maven is installed directly, run `mvn spring-boot:run` from `backend/`. The service listens on port 8080. `spring.jpa.hibernate.ddl-auto=validate` means the schema must exist before startup. See [database setup](docs/DATABASE_SETUP.md) and [API contract](docs/API_CONTRACT.md).

## Tests and API client

Stop the backend before rebuilding, then run `.\mvnw.cmd clean verify` from `backend/`. The unit and HTTP integration tests use an isolated H2 database. Import [the Postman collection](docs/postman/Procurement-Management-System.postman_collection.json), set its `baseUrl` variable to `http://localhost:8080`, and run the **Complete procurement workflow** folder against a development database. See the [workflow guide](docs/WORKFLOW.md) for transitions and the [API contract](docs/API_CONTRACT.md) for routes and payloads.

## Frontend setup (Angular 20)

- **Requirements:** Node.js (v20+ / v22+ / v26+) and npm
- **Port:** `4200` (dev proxy forwards `/api` requests to `http://localhost:8080`)

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:4200` in your browser while the Spring Boot backend is running on port `8080`.

To run frontend production build and unit tests:

```powershell
cd frontend
npm run build
npm test
```

See [Frontend Guide](docs/FRONTEND_GUIDE.md) and [Member 1 Handover](docs/HANDOVER_MEMBER_1.md) for architecture, shared components, and Member 2 continuation instructions.

### Optional Google Maps embed configuration

The Supplier Details page (`/suppliers/:id`) includes a **View on Google Maps** external link built from the supplier's `address` and `city`, plus an optional inline Google Maps Embed preview.

- Set `googleMapsEmbedApiKey` in `frontend/src/environments/environment.development.ts` (development) or `frontend/src/environments/environment.ts` (production) to enable the embedded map iframe.
- Both files default to `''`—do not commit a real API key to version control.
- When `googleMapsEmbedApiKey` is empty (or no address/city is recorded), the page renders a clean fallback notice while keeping the **View on Google Maps** link working when location data is present.

## Transaction frontend

The transaction frontend is implemented in `frontend/src/app/features/requisitions`, `frontend/src/app/features/quotations`, and `frontend/src/app/features/purchase-orders`.

- Requisitions: list/search/filter/sort, create, detail, draft editing, submit, approve, reject, cancel, and draft delete.
- Quotations: list/search/filter/sort, create, detail, pending editing, comparison for approved requisitions, accept/reject decisions, and pending delete.
- Purchase orders: list/search/filter/sort, generate from accepted quotations, detail, draft editing, and workflow status transitions.
- All modules use Spring Boot REST APIs, shared loading/error/empty/status/confirmation components, backend field-error mapping, and the existing ProcureFlow layout.

Transaction routes are:

- `/requisitions`, `/requisitions/new`, `/requisitions/:id`, `/requisitions/:id/edit`
- `/quotations`, `/quotations/new`, `/quotations/:id`, `/quotations/:id/edit`
- `/purchase-orders`, `/purchase-orders/new`, `/purchase-orders/:id`, `/purchase-orders/:id/edit`

## Frontend handoff

Angular clients should use JSON endpoints under `/api`; CORS permits `http://localhost:4200`. Read the API contract before wiring forms. Current workflow assumptions and verification gaps are listed in the [handover](docs/HANDOVER_MEMBER_3.md) and [test report](docs/BACKEND_TEST_REPORT.md).
