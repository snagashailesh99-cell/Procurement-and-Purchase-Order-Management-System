# Backend test report

| Check | Expected | Actual | Result |
|---|---|---|---|
| Runtime/build tools | JDK 21 and Maven build available | Java 21.0.13.1 used; Maven 3.10.0 was present in the local wrapper cache | Pass |
| Maven wrapper bootstrap | Download Maven 3.9.11 and show version | `mvnw.cmd -v` could not connect to Maven Central | Blocked |
| Maven test suite | Compile Java 21 and run tests | `test` with JDK 21.0.13.1: 3 tests, 0 failures/errors; includes isolated H2 HTTP workflow test | Pass |
| Clean test attempt after server launch | Clean outputs and rerun expanded suite | `clean` could not remove `backend/target` while the user's live server was running; rerunning without clean passed | Blocked by live process lock |
| MySQL availability | Verify local server | MySQL 8.0.46 installed; MySQL80 service running; TCP 3306 responds | Pass (availability only) |
| MySQL schema and persistence | Validate five tables and persist API records | User confirmed Hibernate initialized with `ddl-auto=validate`; live create/read/update/delete and workflow requests persisted successfully | Pass |
| Live Supplier/Product CRUD | Actual localhost requests | Create/get/update/delete for both returned expected responses; delete returned 204 | Pass |
| Live transaction workflow | Actual localhost requests | Requisition submit/approve, quote create/compare/accept, PO generate and progress through RECEIVED all succeeded | Pass |
| Live negative cases | Invalid/duplicate/reference restrictions | Duplicate supplier/SKU 409; invalid email/negative price 400; nonexistent product 404; invalid transition/protected deletes 409 | Pass |
| Live CORS | OPTIONS preflight from Angular origin | `http://localhost:4200` returned in Access-Control-Allow-Origin | Pass |
| Live dashboard | Read current database aggregates | Summary returned record counts/value consistent with loaded seed and QA data | Pass |

The Spring Boot application successfully started against MySQL per user confirmation, and the live HTTP checks above verified API behavior against that database. Test workflow records remain in MySQL to preserve referential integrity: `QA-WF-REQ-20261202192440`, `QA-WF-QT-20261202192440`, and `QA-WF-PO-20261202192440` (the PO is RECEIVED for 0.01). Their supplier and product were deactivated. Requisition/quotation/order rows cannot be deleted under implemented workflow restrictions. The expanded H2 test suite passed; rerun `clean test` after stopping the live backend if desired.
