# Final test report

## Executed verification

| Area | Command or check | Actual result | Status |
|---|---|---|---|
| Angular production build | `npm run build` | Build completed successfully; 809.37 kB initial bundle with existing bundle-budget warning | Pass |
| Angular unit tests | `npm test -- --watch=false --browsers=ChromeHeadless` | 7 tests executed, 7 succeeded | Pass |
| Backend Maven verification | `mvnw.cmd clean verify` | 3 tests executed, 0 failures, 0 errors; jar packaged successfully | Pass |
| Local MySQL reachability | TCP check on `localhost:3306` | No listener reached at localhost:3306 | Blocked |
| Full live browser workflow | Angular + Spring Boot + MySQL | Not executed because MySQL is not running and no database credentials were provided | Blocked |

## Implemented frontend coverage

- Requisition list, create, detail, edit, delete, and status actions
- Quotation list, create, detail, edit, delete, comparison, accept, and reject
- Purchase-order list, generation, detail, draft edit, and status actions
- Search, status filtering, sorting, loading, empty, error, badge, notification, and confirmation states
- Reactive-form validation and Spring validation field-error mapping

## Remaining manual checks

The following require MySQL and both running applications:

- Supplier, product, requisition, quotation, and purchase-order persistence
- Dashboard statistics after workflow completion
- Browser refresh and navigation
- Responsive layout at desktop and mobile widths
- Backend-unavailable error handling
- Postman and MySQL screenshot evidence

## Known environment issue

The application uses `procurement_db` through Spring Boot. Local port 3306 did not accept connections during verification. Create/configure MySQL, execute `database/schema.sql` and `database/sample-data.sql`, set `DB_USERNAME` and `DB_PASSWORD`, then start the backend on port 8080.
