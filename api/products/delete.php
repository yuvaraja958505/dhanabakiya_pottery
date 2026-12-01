<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Product ID required for deletion.', null, 400);
}

$pdo = getDB();

// Fetch product details for audit log
$stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
$stmt->execute([$id]);
$product = $stmt->fetch();

if (!$product) {
    sendResponse(false, 'Product not found.', null, 404);
}

try {
    $dStmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_PRODUCT', 'PRODUCTS', $id, ['name' => $product['name'], 'code' => $product['product_code']], null);

    sendResponse(true, "Product '{$product['name']}' deleted successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to delete product: ' . $e->getMessage(), null, 500);
}
