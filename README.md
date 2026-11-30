# Procurement and Purchase Order Management System

This repository contains the Member 4 database and backend foundation for a college procurement and purchase-order project.

## Structure

- `backend/` - Spring Boot 3.5 application (Java 25)
- `database/` - Authoritative MySQL schema and verification scripts
- `docs/` - API contract and handover documentation
- `postman/` - Importable Postman collection

## Prerequisites

- JDK 25
- Maven Wrapper (included)
- MySQL 8.x
- Git

## Quick start

1. Install JDK 25 and set `JAVA_HOME`.
2. Create the database:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/sample-data.sql;
   ```
3. Set database environment variables:
   ```powershell
   $env:DB_URL="jdbc:mysql://localhost:3306/procurement_db"
   $env:DB_USERNAME="procurement_app"
   $env:DB_PASSWORD="<your-local-password>"
   ```
4. Start the backend:
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
5. Open `http://localhost:8080/api/suppliers`.

See [DATABASE_SETUP.md](docs/DATABASE_SETUP.md), [API_CONTRACT.md](docs/API_CONTRACT.md), and [HANDOVER_MEMBER_4.md](docs/HANDOVER_MEMBER_4.md).