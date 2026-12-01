<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$pdo = getDB();

// Ensure product_code is NOT restricted by UNIQUE index so multiple sizes/variants can share the same code
try {
    $pdo->exec("ALTER TABLE products DROP INDEX product_code");
} catch (Exception $e) {
    // Ignore if index already dropped or missing
}

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$name = trim($data['name'] ?? '');

if (!$id || empty($name)) {
    sendResponse(false, 'Valid Product ID and Product Name required.', null, 400);
}

$stmt = $pdo->prepare("
    UPDATE products SET
        product_code = ?,
        sku = ?,
        name = ?,
        name_tamil = ?,
        category_id = ?,
        variant_id = ?,
        unit_id = ?,
        purchase_price = ?,
        selling_price = ?,
        wholesale_price = ?,
        min_stock = ?,
        description = ?,
        status = ?,
        updated_at = NOW()
    WHERE id = ?
");

$code = trim($data['product_code'] ?? '');
if (empty($code)) {
    $code = 'POT-' . str_pad($id, 3, '0', STR_PAD_LEFT);
}

$success = $stmt->execute([
    $code,
    trim($data['sku'] ?? $code),
    $name,
    trim($data['name_tamil'] ?? ''),
    $data['category_id'] ?? null,
    $data['variant_id'] ?? null,
    $data['unit_id'] ?? 1,
    (float)($data['purchase_price'] ?? 0),
    (float)($data['selling_price'] ?? 0),
    (float)($data['wholesale_price'] ?? 0),
    (int)($data['min_stock'] ?? 5),
    trim($data['description'] ?? ''),
    $data['status'] ?? 'ACTIVE',
    $id
]);

if ($success) {
    logAudit($pdo, 1, 'Admin', 'UPDATE_PRODUCT', 'PRODUCTS', $id, null, $data);
    sendResponse(true, 'Product details updated successfully!');
} else {
    sendResponse(false, 'Failed to update product details', null, 500);
}
