CREATE DATABASE IF NOT EXISTS procurement_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE procurement_db;

CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  supplier_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(500) NOT NULL,
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (supplier_id),
  CONSTRAINT uq_suppliers_email UNIQUE (email),
  CONSTRAINT chk_suppliers_name CHECK (CHAR_LENGTH(TRIM(supplier_name)) >= 2),
  INDEX idx_suppliers_status (status),
  INDEX idx_suppliers_name (supplier_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  product_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_code VARCHAR(50) NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  description VARCHAR(1000) NULL,
  unit VARCHAR(30) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (product_id),
  CONSTRAINT uq_products_code UNIQUE (product_code),
  CONSTRAINT chk_products_price CHECK (unit_price >= 0),
  INDEX idx_products_status (status),
  INDEX idx_products_name (product_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_requisitions (
  requisition_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  requisition_number VARCHAR(50) NOT NULL,
  requested_by VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  required_date DATE NOT NULL,
  status ENUM('DRAFT','SUBMITTED','APPROVED','REJECTED','CLOSED') NOT NULL DEFAULT 'DRAFT',
  remarks VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (requisition_id),
  CONSTRAINT uq_requisitions_number UNIQUE (requisition_number),
  INDEX idx_requisitions_status (status),
  INDEX idx_requisitions_department (department)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotations (
  quotation_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  quotation_number VARCHAR(50) NOT NULL,
  requisition_id BIGINT UNSIGNED NOT NULL,
  supplier_id BIGINT UNSIGNED NOT NULL,
  quotation_date DATE NOT NULL,
  valid_until DATE NOT NULL,
  total_amount DECIMAL(15,2) NOT NULL,
  status ENUM('PENDING','ACCEPTED','REJECTED','EXPIRED') NOT NULL DEFAULT 'PENDING',
  remarks VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (quotation_id),
  CONSTRAINT uq_quotations_number UNIQUE (quotation_number),
  CONSTRAINT chk_quotations_amount CHECK (total_amount >= 0),
  CONSTRAINT chk_quotations_dates CHECK (valid_until >= quotation_date),
  CONSTRAINT fk_quotations_requisition FOREIGN KEY (requisition_id)
    REFERENCES purchase_requisitions(requisition_id),
  CONSTRAINT fk_quotations_supplier FOREIGN KEY (supplier_id)
    REFERENCES suppliers(supplier_id),
  INDEX idx_quotations_requisition (requisition_id),
  INDEX idx_quotations_supplier (supplier_id),
  INDEX idx_quotations_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_orders (
  purchase_order_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  purchase_order_number VARCHAR(50) NOT NULL,
  requisition_id BIGINT UNSIGNED NOT NULL,
  quotation_id BIGINT UNSIGNED NOT NULL,
  supplier_id BIGINT UNSIGNED NOT NULL,
  order_date DATE NOT NULL,
  expected_delivery_date DATE NULL,
  total_amount DECIMAL(15,2) NOT NULL,
  status ENUM('DRAFT','APPROVED','ISSUED','PARTIALLY_RECEIVED','RECEIVED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
  remarks VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (purchase_order_id),
  CONSTRAINT uq_purchase_orders_number UNIQUE (purchase_order_number),
  CONSTRAINT chk_purchase_orders_amount CHECK (total_amount >= 0),
  CONSTRAINT fk_purchase_orders_requisition FOREIGN KEY (requisition_id)
    REFERENCES purchase_requisitions(requisition_id),
  CONSTRAINT fk_purchase_orders_quotation FOREIGN KEY (quotation_id)
    REFERENCES quotations(quotation_id),
  CONSTRAINT fk_purchase_orders_supplier FOREIGN KEY (supplier_id)
    REFERENCES suppliers(supplier_id),
  INDEX idx_purchase_orders_requisition (requisition_id),
  INDEX idx_purchase_orders_quotation (quotation_id),
  INDEX idx_purchase_orders_supplier (supplier_id),
  INDEX idx_purchase_orders_status (status)
) ENGINE=InnoDB;
