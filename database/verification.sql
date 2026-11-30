USE procurement_db;

SELECT TABLE_NAME FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'procurement_db' AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

SELECT 'suppliers' AS entity, COUNT(*) AS record_count FROM suppliers
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'purchase_requisitions', COUNT(*) FROM purchase_requisitions
UNION ALL SELECT 'quotations', COUNT(*) FROM quotations
UNION ALL SELECT 'purchase_orders', COUNT(*) FROM purchase_orders;

SELECT q.quotation_number, s.supplier_name, r.requisition_number, q.total_amount, q.status
FROM quotations q
JOIN suppliers s ON s.supplier_id = q.supplier_id
JOIN purchase_requisitions r ON r.requisition_id = q.requisition_id;

SELECT po.purchase_order_number, po.status, s.supplier_name,
       q.quotation_number, r.requisition_number
FROM purchase_orders po
JOIN suppliers s ON s.supplier_id = po.supplier_id
JOIN quotations q ON q.quotation_id = po.quotation_id
JOIN purchase_requisitions r ON r.requisition_id = po.requisition_id;
