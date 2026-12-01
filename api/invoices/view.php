<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$id = (int)($_GET['id'] ?? 0);
if (!$id) {
    sendResponse(false, 'Invalid invoice ID', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("SELECT * FROM invoices WHERE id = ?");
$stmt->execute([$id]);
$invoice = $stmt->fetch();

if (!$invoice) {
    sendResponse(false, 'Invoice not found', null, 404);
}

$itemsStmt = $pdo->prepare("
    SELECT ii.*, p.product_code as product_code_ref, p.name_tamil
    FROM invoice_items ii
    LEFT JOIN products p ON ii.product_id = p.id
    WHERE ii.invoice_id = ?
");
$itemsStmt->execute([$id]);
$items = $itemsStmt->fetchAll();

sendResponse(true, 'Invoice details fetched', [
    'invoice' => $invoice,
    'items' => $items
]);
