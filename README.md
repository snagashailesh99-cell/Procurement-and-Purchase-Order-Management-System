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

Configure credentials in PowerShell without putting passwords in the repository:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/procurement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'your-local-user'
$env:DB_PASSWORD = 'your-local-password'
```

## Run

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

When Maven is installed directly, run `mvn spring-boot:run` from `backend/`. The service listens on port 8080. `spring.jpa.hibernate.ddl-auto=validate` means the schema must exist before startup. See [database setup](docs/DATABASE_SETUP.md) and [API contract](docs/API_CONTRACT.md).

## Tests and API client

Run `mvn clean test` from `backend/` (or `.\mvnw.cmd clean test` once the wrapper is complete). Import [the Postman collection](docs/postman/Procurement-Management-System.postman_collection.json), set its `baseUrl` variable to `http://localhost:8080`, and follow [the workflow guide](docs/WORKFLOW.md).

## Frontend handoff

Angular clients should use JSON endpoints under `/api`; CORS permits `http://localhost:4200`. Read the API contract before wiring forms. Current workflow assumptions and verification gaps are listed in the [handover](docs/HANDOVER_MEMBER_3.md) and [test report](docs/BACKEND_TEST_REPORT.md).
