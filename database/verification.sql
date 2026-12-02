USE procurement_db;
SHOW TABLES;
SELECT 'suppliers' entity,COUNT(*) records FROM suppliers UNION ALL
SELECT 'products',COUNT(*) FROM products UNION ALL
SELECT 'purchase_requisitions',COUNT(*) FROM purchase_requisitions UNION ALL
SELECT 'quotations',COUNT(*) FROM quotations UNION ALL
SELECT 'purchase_orders',COUNT(*) FROM purchase_orders;
SELECT r.request_number,p.product_name,r.quantity,r.status FROM purchase_requisitions r JOIN products p USING(product_id);
SELECT q.quotation_number,s.company_name,r.request_number,q.quoted_amount,q.status FROM quotations q JOIN suppliers s USING(supplier_id) JOIN purchase_requisitions r USING(requisition_id);
SELECT po.po_number,po.status,s.company_name,q.quotation_number,r.request_number,po.total_amount FROM purchase_orders po JOIN suppliers s USING(supplier_id) JOIN quotations q USING(quotation_id) JOIN purchase_requisitions r USING(requisition_id);
