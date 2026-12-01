<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Category ID required for deletion.', null, 400);
}

$pdo = getDB();

// Fetch category details
$stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
$stmt->execute([$id]);
$category = $stmt->fetch();

if (!$category) {
    sendResponse(false, 'Category record not found.', null, 404);
}

try {
    // Unlink products in this category (set category_id to NULL)
    $upProd = $pdo->prepare("UPDATE products SET category_id = NULL WHERE category_id = ?");
    $upProd->execute([$id]);

    // Delete category
    $dStmt = $pdo->prepare("DELETE FROM categories WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_CATEGORY', 'CATEGORIES', $id, 
        ['name' => $category['name']], null
    );

    sendResponse(true, "Category '{$category['name']}' removed successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to remove category: ' . $e->getMessage(), null, 500);
}
