# Backend test report

## December 2, 2026 execution

| Check | Executed result |
|---|---|
| Windows build | JDK 21.0.13.1 and Maven Wrapper 3.9.11 ran clean verify successfully and produced the executable jar. Maven removed its target directory during clean. |
| Unit tests | RequestValidationTest ran 2 tests, with 0 failures, errors, or skips. |
| HTTP integration | ProcurementWorkflowApiTest ran 1 integration test against isolated H2, with 0 failures, errors, or skips. It covers all five entity types, updates and read-back, eligible deletion, uniqueness, validation, numeric sorting, empty search, quotation rejection and acceptance, order transitions, delivery boundary, dashboard, and CORS. |
| Postman collection on H2 | Newman loaded and ran the workflow and error folders. 18 HTTP requests, 22 assertions, 0 failures. |
| MySQL 8.0.46, isolated | Executed schema.sql, sample-data.sql, and verification.sql. MySQL reported five base tables and five InnoDB tables. Spring Boot authenticated and passed schema validation. |
| Postman collection on MySQL | Newman ran the same 18 HTTP requests and 22 assertions with 0 failures. Created all five types, completed the order through RECEIVED, checked the live dashboard, and confirmed the referenced supplier returned HTTP 409 on deletion. |
| MySQL persistence | A separate SQL connection confirmed the received order, accepted quotation, matching supplier, requisition, and amount. It found zero requisitions with duplicate accepted quotations. The HTTP dashboard order total increased by one. |
| Existing local MySQL 8.0.46 | The operator confirmed authenticated startup on port 8080 with Hikari and all five JPA repositories. All 23 read-only HTTP checks passed against the running backend. The dashboard matched the five collection totals (4 suppliers, 4 products, 3 requisitions, 2 quotations, and 2 orders). |
| Local API smoke coverage | List/detail reads, SKU search, numeric sorting, empty search, supplier status filtering, supplier quotation lookup, quotation comparison, and both delivery lists passed. An existing received order matched its accepted quotation by supplier, requisition, and amount. The API returned structured 400 and 404 responses and accepted the Angular CORS preflight. |

MySQL write tests used a separate temporary instance with generated credentials. The smoke test on the existing development instance used GET and OPTIONS only and preserved its schema and records. Newman verified that the collection loads and runs. Postman Desktop import and submission screenshots remain manual.
