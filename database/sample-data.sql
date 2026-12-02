USE procurement_db;

INSERT IGNORE INTO suppliers (supplier_code,company_name,contact_person,email,phone,address,city,status) VALUES
('SUP-001','Karnataka Office Supplies','Anil Kumar','sales@karnatakaoffice.example','+91-80-5550101','12 MG Road','Bengaluru','ACTIVE'),
('SUP-002','Precision Engineering Works','Meera Rao','orders@precision.example','+91-80-5550102','44 Peenya Industrial Area','Bengaluru','ACTIVE'),
('SUP-003','GreenTech Solutions','Nisha Das','procurement@greentech.example','+91-80-5550103','8 IT Park Road','Bengaluru','INACTIVE');

INSERT IGNORE INTO products (sku,product_name,description,unit,standard_price,active) VALUES
('PAPER-A4','A4 Copier Paper','80 GSM, 500 sheets per ream','REAM',350.00,TRUE),
('LAPTOP-BUS','Business Laptop','14-inch administrative laptop','UNIT',65000.00,TRUE),
('CHAIR-ERG','Ergonomic Office Chair','Adjustable office chair','UNIT',12000.00,TRUE);

INSERT IGNORE INTO purchase_requisitions
(request_number,request_date,department,requested_by,required_date,product_id,quantity,estimated_price,status,remarks)
SELECT 'PR-2026-001','2026-11-20','Administration','Ananya Rao','2026-12-15',product_id,150,54000.00,'APPROVED','Quarterly office supply requirement' FROM products WHERE sku='PAPER-A4';
INSERT IGNORE INTO purchase_requisitions
(request_number,request_date,department,requested_by,required_date,product_id,quantity,estimated_price,status,remarks)
SELECT 'PR-2026-002','2026-11-21','IT','Vikram Kumar','2026-12-20',product_id,2,135000.00,'SUBMITTED','Replacement laptops' FROM products WHERE sku='LAPTOP-BUS';

INSERT IGNORE INTO quotations
(quotation_number,requisition_id,supplier_id,quotation_date,validity_date,quoted_amount,delivery_days,status,remarks)
SELECT 'QT-2026-001',r.requisition_id,s.supplier_id,'2026-11-22','2026-12-20',52500.00,10,'ACCEPTED','Includes delivery'
FROM purchase_requisitions r JOIN suppliers s ON s.supplier_code='SUP-001' WHERE r.request_number='PR-2026-001';

INSERT IGNORE INTO purchase_orders
(po_number,supplier_id,requisition_id,quotation_id,order_date,expected_delivery_date,total_amount,status,remarks)
SELECT 'PO-2026-001',q.supplier_id,q.requisition_id,q.quotation_id,'2026-11-25','2026-12-02',q.quoted_amount,'ISSUED','Initial order'
FROM quotations q WHERE q.quotation_number='QT-2026-001';
