<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$name = trim($data['name'] ?? '');
$description = trim($data['description'] ?? '');
$status = strtoupper(trim($data['status'] ?? 'ACTIVE'));

if (!$id || empty($name)) {
    sendResponse(false, 'Category ID and Name are required.', null, 400);
}

$pdo = getDB();

// Fetch existing record
$stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
$stmt->execute([$id]);
$existing = $stmt->fetch();

if (!$existing) {
    sendResponse(false, 'Category record not found.', null, 404);
}

try {
    $uStmt = $pdo->prepare("UPDATE categories SET name = ?, description = ?, status = ? WHERE id = ?");
    $uStmt->execute([$name, $description, $status, $id]);

    logAudit($pdo, 1, 'Admin', 'UPDATE_CATEGORY', 'CATEGORIES', $id, 
        ['name' => $existing['name'], 'description' => $existing['description']], 
        ['name' => $name, 'description' => $description, 'status' => $status]
    );

    sendResponse(true, "Category '{$name}' updated successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Category name already exists or update failed: ' . $e->getMessage(), null, 400);
}
