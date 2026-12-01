<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$data = getJsonInput();
$name = trim($data['name'] ?? '');
if (empty($name)) {
    sendResponse(false, 'Variant Name is required.', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("INSERT INTO product_variants (name, description) VALUES (?, ?)");
try {
    $stmt->execute([$name, trim($data['description'] ?? '')]);
    sendResponse(true, 'Variant created', ['id' => $pdo->lastInsertId()]);
} catch (Exception $e) {
    sendResponse(false, 'Variant already exists.', null, 400);
}
