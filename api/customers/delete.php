<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Customer ID required for deletion.', null, 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
$stmt->execute([$id]);
$customer = $stmt->fetch();

if (!$customer) {
    sendResponse(false, 'Customer record not found.', null, 404);
}

try {
    $dStmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_CUSTOMER', 'CUSTOMERS', $id, ['name' => $customer['name'], 'code' => $customer['customer_code']], null);

    sendResponse(true, "Customer '{$customer['name']}' deleted successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to delete customer: ' . $e->getMessage(), null, 500);
}
