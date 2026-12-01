<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$id = (int)($_GET['id'] ?? 0);
if (!$id) {
    sendResponse(false, 'Invalid quotation ID', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("SELECT * FROM quotations WHERE id = ?");
$stmt->execute([$id]);
$quotation = $stmt->fetch();

if (!$quotation) {
    sendResponse(false, 'Quotation not found', null, 404);
}

$itemsStmt = $pdo->prepare("
    SELECT qi.*, p.product_code
    FROM quotation_items qi
    LEFT JOIN products p ON qi.product_id = p.id
    WHERE qi.quotation_id = ?
");
$itemsStmt->execute([$id]);
$items = $itemsStmt->fetchAll();

sendResponse(true, 'Quotation details fetched', [
    'quotation' => $quotation,
    'items' => $items
]);
