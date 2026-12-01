<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$name = trim($data['name'] ?? '');
$description = trim($data['description'] ?? '');

if (!$id || empty($name)) {
    sendResponse(false, 'Variant ID and Name are required.', null, 400);
}

$pdo = getDB();

// Fetch existing record
$stmt = $pdo->prepare("SELECT * FROM product_variants WHERE id = ?");
$stmt->execute([$id]);
$existing = $stmt->fetch();

if (!$existing) {
    sendResponse(false, 'Size / Variant record not found.', null, 404);
}

try {
    $uStmt = $pdo->prepare("UPDATE product_variants SET name = ?, description = ? WHERE id = ?");
    $uStmt->execute([$name, $description, $id]);

    logAudit($pdo, 1, 'Admin', 'UPDATE_VARIANT', 'VARIANTS', $id, 
        ['name' => $existing['name']], 
        ['name' => $name, 'description' => $description]
    );

    sendResponse(true, "Size / Variant '{$name}' updated successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Variant name already exists or update failed.', null, 400);
}
