USE procurement_db;
SHOW TABLES;
SHOW CREATE TABLE suppliers;
SHOW CREATE TABLE products;
SHOW CREATE TABLE purchase_requisitions;
SHOW CREATE TABLE quotations;
SHOW CREATE TABLE purchase_orders;

SELECT table_name, engine
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'
ORDER BY table_name;

SELECT table_name, column_name, referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = DATABASE() AND referenced_table_name IS NOT NULL
ORDER BY table_name, column_name;
SELECT 'suppliers' entity,COUNT(*) records FROM suppliers UNION ALL
SELECT 'products',COUNT(*) FROM products UNION ALL
SELECT 'purchase_requisitions',COUNT(*) FROM purchase_requisitions UNION ALL
SELECT 'quotations',COUNT(*) FROM quotations UNION ALL
SELECT 'purchase_orders',COUNT(*) FROM purchase_orders;
SELECT r.request_number,p.product_name,r.quantity,r.status FROM purchase_requisitions r JOIN products p USING(product_id);
SELECT q.quotation_number,s.company_name,r.request_number,q.quoted_amount,q.status FROM quotations q JOIN suppliers s USING(supplier_id) JOIN purchase_requisitions r USING(requisition_id);
SELECT po.po_number, po.status, s.company_name, q.quotation_number, r.request_number, po.total_amount
FROM purchase_orders po
JOIN suppliers s ON s.supplier_id = po.supplier_id
JOIN quotations q ON q.quotation_id = po.quotation_id
JOIN purchase_requisitions r ON r.requisition_id = po.requisition_id;

-- Expect zero rows from each workflow integrity check.
SELECT requisition_id, COUNT(*) AS accepted_count
FROM quotations WHERE status = 'ACCEPTED'
GROUP BY requisition_id HAVING COUNT(*) > 1;

SELECT po.po_number, q.quotation_number
FROM purchase_orders po
JOIN quotations q USING (quotation_id)
JOIN purchase_requisitions r ON r.requisition_id = po.requisition_id
WHERE q.status <> 'ACCEPTED' OR r.status <> 'APPROVED'
   OR po.supplier_id <> q.supplier_id OR po.requisition_id <> q.requisition_id
   OR po.total_amount <> q.quoted_amount OR po.expected_delivery_date < po.order_date;
