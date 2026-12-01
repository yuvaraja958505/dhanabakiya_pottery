<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Purchase ID required for deletion.', null, 400);
}

$pdo = getDB();

// Fetch existing purchase order
$stmt = $pdo->prepare("SELECT * FROM purchase_orders WHERE id = ?");
$stmt->execute([$id]);
$purchase = $stmt->fetch();

if (!$purchase) {
    sendResponse(false, 'Purchase order not found.', null, 404);
}

// Fetch items
$itemsStmt = $pdo->prepare("SELECT * FROM purchase_items WHERE purchase_id = ?");
$itemsStmt->execute([$id]);
$items = $itemsStmt->fetchAll();

$pdo->beginTransaction();

try {
    // 1. Reverse stock additions for each item in the purchase
    foreach ($items as $item) {
        recordStockTransaction(
            $pdo,
            (int)$item['product_id'],
            1,
            'PURCHASE_CANCEL',
            'PURCHASE_DELETE',
            $id,
            0,
            (int)$item['quantity'],
            (float)$item['purchase_rate'],
            "Stock reversed on deletion of Purchase Order #{$purchase['purchase_number']}",
            1
        );
    }

    // 2. Revert supplier balance if balance_amount > 0
    $supplierId = (int)$purchase['supplier_id'];
    $balanceAmount = (float)$purchase['balance_amount'];
    if ($balanceAmount > 0 && $supplierId > 0) {
        $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
        $sUp->execute([$balanceAmount, $supplierId]);
    }

    // 3. Delete Purchase Order (cascades to purchase_items via FK)
    $dStmt = $pdo->prepare("DELETE FROM purchase_orders WHERE id = ?");
    $dStmt->execute([$id]);

    $pdo->commit();

    logAudit($pdo, 1, 'Admin', 'DELETE_PURCHASE', 'PURCHASES', $id, 
        ['purchase_number' => $purchase['purchase_number'], 'total_amount' => $purchase['total_amount']], null
    );

    sendResponse(true, "Purchase Order #{$purchase['purchase_number']} removed and stock additions reversed successfully.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to delete purchase order: ' . $e->getMessage(), null, 500);
}
