<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Variant ID required for deletion.', null, 400);
}

$pdo = getDB();

// Fetch variant details
$stmt = $pdo->prepare("SELECT * FROM product_variants WHERE id = ?");
$stmt->execute([$id]);
$variant = $stmt->fetch();

if (!$variant) {
    sendResponse(false, 'Size / Variant record not found.', null, 404);
}

try {
    $dStmt = $pdo->prepare("DELETE FROM product_variants WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_VARIANT', 'VARIANTS', $id, 
        ['name' => $variant['name']], null
    );

    sendResponse(true, "Size / Variant '{$variant['name']}' removed successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to remove variant: ' . $e->getMessage(), null, 500);
}
