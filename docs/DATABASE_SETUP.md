# MySQL setup

1. Install MySQL Server 8 and optionally MySQL Workbench from the official MySQL downloads page. Start the MySQL service and connect to the local instance in Workbench.
2. Open `database/schema.sql` and execute it. It creates `procurement_db` and five InnoDB tables with keys, checks, indexes, and status enums.
3. Execute `database/sample-data.sql`, then `database/verification.sql` to inspect records and joins.
4. Create a local least-privilege database user in Workbench or use a local development account. Do not commit credentials.
5. In the terminal that will run Spring Boot, set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. Defaults are in `backend/src/main/resources/application.properties`; password defaults empty.
6. Start the app. Hibernate validates, but does not create, tables (`ddl-auto=validate`).

The schema script is idempotent for a fresh/compatible schema but does not ALTER the previous Member 4 table definitions. For an existing database, take a backup and prepare a reviewed migration that preserves records before running the updated application.

Common issues: `Communications link failure` means MySQL is stopped or host/port is wrong; `Access denied` means the DB user/password or grants are wrong; `Table ... doesn't exist` means schema.sql was not executed; Hibernate validation errors usually mean an older schema is still present. Check `SELECT VERSION();` and the five table definitions in Workbench.
