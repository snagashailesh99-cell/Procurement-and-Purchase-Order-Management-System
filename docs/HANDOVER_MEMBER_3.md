# Member 3 frontend handover

## Run the backend

Use JDK 21 and MySQL 8. Configure the database and environment variables in the same PowerShell terminal that will run Spring Boot. From backend/, run the Windows wrapper with spring-boot:run. Use clean verify for tests before starting the server. [Database setup](DATABASE_SETUP.md)

## Member 1 and Member 2 integration

- **Member 1** configures Angular HttpClient with base URL `http://localhost:8080/api`. Run Angular on `http://localhost:4200` for CORS. Use `/suppliers`, `/products` and `/dashboard/summary` for the master-data screens and dashboard. Supplier status uses ACTIVE or INACTIVE. Products expose the boolean active field.
- **Member 2** uses `/requisitions`, `/quotations` and `/purchase-orders`. Use returned numeric id values as foreign keys. Show comparison by requisition, submit decisions with action=accept or action=reject, and submit workflow transitions with the documented status JSON.
- Use the API contract for every JSON body and enum. Dates are YYYY-MM-DD. Keep form field names aligned with fieldErrors keys. Display the message for 409 conflicts and handle empty lists as successful results. [API contract](API_CONTRACT.md)
- The requisition lifecycle is DRAFT, SUBMITTED, then APPROVED or REJECTED, with cancellation available at documented points. A PENDING quotation can be accepted or rejected. An order moves through DRAFT, APPROVED, ISSUED and RECEIVED, with PARTIALLY_RECEIVED or CANCELLED where permitted. Enable action buttons according to the transition table. [Workflow rules](WORKFLOW.md)
- Import the Postman collection and use the Complete procurement workflow folder against a development database. The example starts by creating unique supplier and product records and saves IDs as each create request succeeds. After the run, review the dashboard and open or delayed delivery lists. [Postman collection](postman/Procurement-Management-System.postman_collection.json)

## Operating assumptions

The backend has one product per requisition and at most one purchase order per requisition. Business approvals are status updates. List endpoints return unpaginated arrays. The dashboard counts pending quotations and excludes received or cancelled orders from delivery windows. Expired quotations are blocked from acceptance. Review the test report for verification evidence and the screenshot checklist for the demonstration. [Test report](BACKEND_TEST_REPORT.md) [Screenshot checklist](SCREENSHOT_CHECKLIST.md)
