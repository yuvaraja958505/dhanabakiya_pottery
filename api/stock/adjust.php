<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$productId = (int)($data['product_id'] ?? 0);
$adjustmentType = strtoupper(trim($data['adjustment_type'] ?? 'ADD')); // ADD or REMOVE
$quantity = (int)($data['quantity'] ?? 0);
$remarks = trim($data['remarks'] ?? 'Manual Stock Adjustment');

if (!$productId || $quantity <= 0) {
    sendResponse(false, 'Product ID and valid quantity required.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $pStmt = $pdo->prepare("SELECT purchase_price FROM products WHERE id = ? FOR UPDATE");
    $pStmt->execute([$productId]);
    $costPrice = (float)$pStmt->fetchColumn();

    $qtyIn = ($adjustmentType === 'ADD') ? $quantity : 0;
    $qtyOut = ($adjustmentType === 'REMOVE') ? $quantity : 0;

    $newStock = recordStockTransaction(
        $pdo,
        $productId,
        1,
        'ADJUSTMENT',
        'MANUAL_ADJUST',
        null,
        $qtyIn,
        $qtyOut,
        $costPrice,
        $remarks,
        1
    );

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'ADJUST_STOCK', 'STOCK', $productId, null, ['type' => $adjustmentType, 'qty' => $quantity, 'new_stock' => $newStock]);

    sendResponse(true, "Stock updated successfully. New balance: {$newStock}", ['new_stock' => $newStock]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Stock adjustment failed: ' . $e->getMessage(), null, 500);
}
