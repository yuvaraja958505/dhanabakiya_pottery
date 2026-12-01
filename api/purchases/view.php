<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$id = (int)($_GET['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Purchase ID required.', null, 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("
    SELECT po.*, s.mobile AS supplier_mobile, s.company AS supplier_company, s.address AS supplier_address
    FROM purchase_orders po
    LEFT JOIN suppliers s ON po.supplier_id = s.id
    WHERE po.id = ?
");
$stmt->execute([$id]);
$purchase = $stmt->fetch();

if (!$purchase) {
    sendResponse(false, 'Purchase order not found.', null, 404);
}

$itemStmt = $pdo->prepare("
    SELECT pi.*, p.product_code
    FROM purchase_items pi
    LEFT JOIN products p ON pi.product_id = p.id
    WHERE pi.purchase_id = ?
");
$itemStmt->execute([$id]);
$items = $itemStmt->fetchAll();

sendResponse(true, 'Purchase order details fetched', [
    'purchase' => $purchase,
    'items' => $items
]);
