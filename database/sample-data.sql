USE procurement_db;

INSERT IGNORE INTO suppliers (supplier_name, email, phone, address, status) VALUES
('Karnataka Office Supplies', 'sales@karnatakaoffice.example', '+91-80-5550101', '12 MG Road, Bengaluru', 'ACTIVE'),
('Precision Engineering Works', 'orders@precision.example', '+91-80-5550102', '44 Peenya Industrial Area, Bengaluru', 'ACTIVE'),
('GreenTech Solutions', 'procurement@greentech.example', '+91-80-5550103', '8 IT Park Road, Bengaluru', 'INACTIVE');

INSERT IGNORE INTO products (product_code, product_name, description, unit, unit_price, status) VALUES
('PAPER-A4', 'A4 Copier Paper', '80 GSM copier paper, 500 sheets per ream', 'REAM', 350.00, 'ACTIVE'),
('LAPTOP-BUS', 'Business Laptop', '14-inch laptop for administrative staff', 'UNIT', 65000.00, 'ACTIVE'),
('CHAIR-ERG', 'Ergonomic Office Chair', 'Adjustable ergonomic chair', 'UNIT', 12000.00, 'ACTIVE');

INSERT IGNORE INTO purchase_requisitions
(requisition_number, requested_by, department, required_date, status, remarks) VALUES
('PR-2026-001', 'Ananya Rao', 'Administration', '2026-12-15', 'APPROVED', 'Quarterly office supply requirement'),
('PR-2026-002', 'Vikram Kumar', 'IT', '2026-12-20', 'SUBMITTED', 'Replacement laptops');

INSERT IGNORE INTO quotations
(quotation_number, requisition_id, supplier_id, quotation_date, valid_until, total_amount, status, remarks)
SELECT 'QT-2026-001', r.requisition_id, s.supplier_id, '2026-11-20', '2026-12-20', 52500.00, 'PENDING', 'Includes delivery'
FROM purchase_requisitions r JOIN suppliers s
WHERE r.requisition_number = 'PR-2026-001' AND s.email = 'sales@karnatakaoffice.example';

INSERT IGNORE INTO purchase_orders
(purchase_order_number, requisition_id, quotation_id, supplier_id, order_date, expected_delivery_date, total_amount, status, remarks)
SELECT 'PO-2026-001', r.requisition_id, q.quotation_id, s.supplier_id, '2026-11-25', '2026-12-10', 52500.00, 'ISSUED', 'Initial order'
FROM purchase_requisitions r JOIN quotations q ON q.requisition_id = r.requisition_id
JOIN suppliers s ON s.supplier_id = q.supplier_id
WHERE r.requisition_number = 'PR-2026-001' AND q.quotation_number = 'QT-2026-001';
