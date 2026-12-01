<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$data = getJsonInput();
$name = trim($data['name'] ?? '');
if (empty($name)) {
    sendResponse(false, 'Category Name is required.', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
try {
    $stmt->execute([$name, trim($data['description'] ?? '')]);
    sendResponse(true, 'Category created', ['id' => $pdo->lastInsertId()]);
} catch (Exception $e) {
    sendResponse(false, 'Category already exists or invalid data.', null, 400);
}
