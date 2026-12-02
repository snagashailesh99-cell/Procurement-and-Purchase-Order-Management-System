# Member 4 foundation handover

The backend uses Java 21, Maven Wrapper, Spring Boot 3.5.7, Spring Data JPA, Hibernate and MySQL 8. Java source is under `backend/src/main/java/com/procurement` and the database scripts are under `database/`.

- The five InnoDB tables are suppliers, products, purchase_requisitions, quotations and purchase_orders. The ER diagram shows the foreign keys. Requisitions reference a single product and quantity. Purchase orders reference an accepted quotation and the database enforces one order per requisition.
- For a fresh development database, apply schema.sql, optionally apply sample-data.sql, and run verification.sql. For an existing compatible database, run verification.sql directly. Database setup explains how to handle an older schema. [Database setup](DATABASE_SETUP.md)
- Set DB_URL, DB_USERNAME and DB_PASSWORD in the launch terminal. Hibernate validates the existing schema at startup. The default API port is 8080.
- The supplier and product APIs return numeric IDs for frontend selection controls. Referenced master records are protected by foreign keys. Use supplier status or the product active flag to retire them from new procurement.
- Member 3 owns the transaction workflow and dashboard. Members 1 and 2 should integrate using the published contract and collection. [API contract](API_CONTRACT.md)
