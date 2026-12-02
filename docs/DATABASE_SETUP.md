# MySQL setup

1. Install MySQL Server 8 and MySQL Workbench. Start the service and connect to the server in Workbench.
2. For a fresh local database, execute database/schema.sql, then database/sample-data.sql if you want example records. For an existing compatible procurement_db, use the existing rows.
3. Execute database/verification.sql to inspect engines, table definitions, foreign keys, counts, sample joins, and workflow integrity. The final two queries should return zero rows.
4. Use a local development database user with the privileges needed for the API. Set credentials in the PowerShell terminal that launches Spring Boot.

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/procurement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = Read-Host 'MySQL username'
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'MySQL password' -AsSecureString)).Password
Set-Location backend
.\mvnw.cmd spring-boot:run
```

Hibernate validates the schema at startup. After stopping the API, close that terminal to clear the session credentials. The schema script is repeatable for a compatible schema. For an older table definition, back up the database and prepare a migration that preserves existing records before applying a schema change.

Connect suppliers and requisitions through quotations. Each requisition references a product and has at most one purchase order, which records the accepted quotation and supplier. [ER diagram](ER_DIAGRAM.md)

- A communications link failure usually indicates that the service is stopped or that the host or port is incorrect.
- Access denied indicates that the database username, password or grants need checking.
- A missing table or validation failure calls for inspecting the five table definitions in Workbench.
