CREATE DATABASE IF NOT EXISTS procurement_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE procurement_db;

CREATE TABLE IF NOT EXISTS suppliers (
 supplier_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, supplier_code VARCHAR(50) NOT NULL,
 company_name VARCHAR(150) NOT NULL, contact_person VARCHAR(150) NOT NULL,
 email VARCHAR(255) NOT NULL, phone VARCHAR(30) NOT NULL, address VARCHAR(500) NOT NULL,
 city VARCHAR(100) NOT NULL, status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(supplier_id), UNIQUE KEY uq_suppliers_code(supplier_code), UNIQUE KEY uq_suppliers_email(email),
 INDEX idx_suppliers_status(status), INDEX idx_suppliers_company(company_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
 product_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, sku VARCHAR(50) NOT NULL,
 product_name VARCHAR(150) NOT NULL, description VARCHAR(1000), unit VARCHAR(30) NOT NULL,
 standard_price DECIMAL(15,2) NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(product_id), UNIQUE KEY uq_products_sku(sku),
 CONSTRAINT chk_products_price CHECK(standard_price >= 0), INDEX idx_products_name(product_name), INDEX idx_products_active(active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_requisitions (
 requisition_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, request_number VARCHAR(50) NOT NULL,
 request_date DATE NOT NULL, department VARCHAR(100) NOT NULL, requested_by VARCHAR(150) NOT NULL,
 required_date DATE NOT NULL, product_id BIGINT UNSIGNED NOT NULL, quantity INT NOT NULL,
 estimated_price DECIMAL(15,2) NOT NULL, status ENUM('DRAFT','SUBMITTED','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
 remarks VARCHAR(1000), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(requisition_id), UNIQUE KEY uq_requisitions_number(request_number),
 CONSTRAINT chk_requisition_quantity CHECK(quantity > 0), CONSTRAINT chk_requisition_estimate CHECK(estimated_price >= 0),
 CONSTRAINT fk_requisition_product FOREIGN KEY(product_id) REFERENCES products(product_id),
 INDEX idx_requisition_status(status), INDEX idx_requisition_department(department), INDEX idx_requisition_date(request_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotations (
 quotation_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, quotation_number VARCHAR(50) NOT NULL,
 requisition_id BIGINT UNSIGNED NOT NULL, supplier_id BIGINT UNSIGNED NOT NULL,
 quotation_date DATE NOT NULL, validity_date DATE NOT NULL, quoted_amount DECIMAL(15,2) NOT NULL,
 delivery_days INT NOT NULL, status ENUM('PENDING','ACCEPTED','REJECTED','EXPIRED') NOT NULL DEFAULT 'PENDING',
 remarks VARCHAR(1000), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(quotation_id), UNIQUE KEY uq_quotations_number(quotation_number),
 CONSTRAINT chk_quotation_amount CHECK(quoted_amount >= 0), CONSTRAINT chk_quotation_delivery CHECK(delivery_days > 0),
 CONSTRAINT chk_quotation_dates CHECK(validity_date >= quotation_date),
 CONSTRAINT fk_quotation_requisition FOREIGN KEY(requisition_id) REFERENCES purchase_requisitions(requisition_id),
 CONSTRAINT fk_quotation_supplier FOREIGN KEY(supplier_id) REFERENCES suppliers(supplier_id),
 INDEX idx_quotation_requisition(requisition_id), INDEX idx_quotation_supplier(supplier_id), INDEX idx_quotation_status(status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_orders (
 purchase_order_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, po_number VARCHAR(50) NOT NULL,
 supplier_id BIGINT UNSIGNED NOT NULL, requisition_id BIGINT UNSIGNED NOT NULL,
 quotation_id BIGINT UNSIGNED NOT NULL, order_date DATE NOT NULL, expected_delivery_date DATE,
 total_amount DECIMAL(15,2) NOT NULL,
 status ENUM('DRAFT','APPROVED','ISSUED','PARTIALLY_RECEIVED','RECEIVED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
 remarks VARCHAR(1000), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(purchase_order_id), UNIQUE KEY uq_po_number(po_number), UNIQUE KEY uq_po_requisition(requisition_id), UNIQUE KEY uq_po_quotation(quotation_id),
 CONSTRAINT chk_po_amount CHECK(total_amount >= 0),
 CONSTRAINT fk_po_supplier FOREIGN KEY(supplier_id) REFERENCES suppliers(supplier_id),
 CONSTRAINT fk_po_requisition FOREIGN KEY(requisition_id) REFERENCES purchase_requisitions(requisition_id),
 CONSTRAINT fk_po_quotation FOREIGN KEY(quotation_id) REFERENCES quotations(quotation_id),
 INDEX idx_po_status(status), INDEX idx_po_delivery(expected_delivery_date)
) ENGINE=InnoDB;
