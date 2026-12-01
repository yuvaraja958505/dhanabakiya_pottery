<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$items = $data['items'] ?? [];

if (!$id || empty($items)) {
    sendResponse(false, 'Valid Purchase ID and at least 1 item required.', null, 400);
}

$pdo = getDB();

// Fetch existing purchase order
$stmt = $pdo->prepare("SELECT * FROM purchase_orders WHERE id = ?");
$stmt->execute([$id]);
$oldPurchase = $stmt->fetch();

if (!$oldPurchase) {
    sendResponse(false, 'Purchase order not found.', null, 404);
}

// Fetch existing items
$oldItemsStmt = $pdo->prepare("SELECT * FROM purchase_items WHERE purchase_id = ?");
$oldItemsStmt->execute([$id]);
$oldItems = $oldItemsStmt->fetchAll();

$pdo->beginTransaction();

try {
    // 1. Reverse previous stock additions for old items
    foreach ($oldItems as $oldItem) {
        recordStockTransaction(
            $pdo,
            (int)$oldItem['product_id'],
            1,
            'PURCHASE_CANCEL',
            'PURCHASE_UPDATE',
            $id,
            0,
            (int)$oldItem['quantity'],
            (float)$oldItem['purchase_rate'],
            "Reversing stock for purchase order update #{$oldPurchase['purchase_number']}",
            1
        );
    }

    // 2. Reverse previous supplier balance
    $oldSupplierId = (int)$oldPurchase['supplier_id'];
    $oldBalance = (float)$oldPurchase['balance_amount'];
    if ($oldBalance > 0 && $oldSupplierId > 0) {
        $sRev = $pdo->prepare("UPDATE suppliers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
        $sRev->execute([$oldBalance, $oldSupplierId]);
    }

    // 3. Calculate new values
    $subtotal = (float)($data['subtotal'] ?? 0);
    $tax = (float)($data['tax_amount'] ?? 0);
    $discount = (float)($data['discount_amount'] ?? 0);
    $totalAmount = (float)($data['total_amount'] ?? 0);
    $paidAmount = (float)($data['paid_amount'] ?? $totalAmount);
    $balanceAmount = $totalAmount - $paidAmount;
    if ($balanceAmount < 0) $balanceAmount = 0;

    $payStatus = 'PAID';
    if ($paidAmount <= 0) {
        $payStatus = 'UNPAID';
    } elseif ($balanceAmount > 0) {
        $payStatus = 'PARTIAL';
    }

    $newSupplierId = (int)($data['supplier_id'] ?? $oldSupplierId);
    $newSupplierName = trim($data['supplier_name'] ?? $oldPurchase['supplier_name']);
    $date = !empty($data['date']) ? $data['date'] : $oldPurchase['date'];
    $remarks = trim($data['remarks'] ?? '');

    // 4. Update purchase order
    $uStmt = $pdo->prepare("
        UPDATE purchase_orders 
        SET supplier_id = ?, supplier_name = ?, date = ?, subtotal = ?, tax_amount = ?, discount_amount = ?, total_amount = ?, paid_amount = ?, balance_amount = ?, payment_status = ?, remarks = ?
        WHERE id = ?
    ");
    $uStmt->execute([
        $newSupplierId,
        $newSupplierName,
        $date,
        $subtotal,
        $tax,
        $discount,
        $totalAmount,
        $paidAmount,
        $balanceAmount,
        $payStatus,
        $remarks,
        $id
    ]);

    // 5. Replace items
    $delItems = $pdo->prepare("DELETE FROM purchase_items WHERE purchase_id = ?");
    $delItems->execute([$id]);

    $itemStmt = $pdo->prepare("
        INSERT INTO purchase_items 
        (purchase_id, product_id, product_name, size, quantity, purchase_rate, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $qty = (int)$item['quantity'];
        $rate = (float)$item['purchase_rate'];
        $itemTotal = (float)($item['total_amount'] ?? ($qty * $rate));

        $itemStmt->execute([
            $id,
            $pId,
            $item['product_name'],
            $item['size'] ?? '',
            $qty,
            $rate,
            $itemTotal
        ]);

        // Record new stock transaction
        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'PURCHASE',
            'PURCHASE',
            $id,
            $qty,
            0,
            $rate,
            "Updated Purchase Order #{$oldPurchase['purchase_number']}",
            1
        );
    }

    // 6. Update new supplier balance if balance > 0
    if ($balanceAmount > 0 && $newSupplierId > 0) {
        $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = current_balance + ? WHERE id = ?");
        $sUp->execute([$balanceAmount, $newSupplierId]);
    }

    $pdo->commit();

    logAudit($pdo, 1, 'Admin', 'UPDATE_PURCHASE', 'PURCHASES', $id, 
        ['total_amount' => $oldPurchase['total_amount']], 
        ['total_amount' => $totalAmount, 'supplier' => $newSupplierName]
    );

    sendResponse(true, "Purchase order #{$oldPurchase['purchase_number']} updated and stock synced successfully.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to update purchase order: ' . $e->getMessage(), null, 500);
}
