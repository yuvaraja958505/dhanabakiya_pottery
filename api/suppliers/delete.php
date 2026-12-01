<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Supplier ID required for deletion.', null, 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT * FROM suppliers WHERE id = ?");
$stmt->execute([$id]);
$supplier = $stmt->fetch();

if (!$supplier) {
    sendResponse(false, 'Supplier record not found.', null, 404);
}

try {
    $dStmt = $pdo->prepare("DELETE FROM suppliers WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_SUPPLIER', 'SUPPLIERS', $id, ['name' => $supplier['name'], 'code' => $supplier['supplier_code']], null);

    sendResponse(true, "Supplier '{$supplier['name']}' deleted successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to delete supplier: ' . $e->getMessage(), null, 500);
}
