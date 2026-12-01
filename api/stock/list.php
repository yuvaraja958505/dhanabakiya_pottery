<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$sql = "
    SELECT p.id, p.product_code, p.sku, p.name, p.name_tamil, p.purchase_price, p.selling_price, 
           p.current_stock, p.damaged_stock, p.min_stock, c.name as category_name, v.name as variant_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN product_variants v ON p.variant_id = v.id
    ORDER BY p.name ASC
";
$stock = $pdo->query($sql)->fetchAll();
sendResponse(true, 'Stock inventory levels fetched', ['stock' => $stock]);
