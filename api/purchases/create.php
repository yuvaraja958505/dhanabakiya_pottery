<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$items = $data['items'] ?? [];

if (empty($items)) {
    sendResponse(false, 'Purchase order must contain at least 1 item.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $purNumber = getNextSequence($pdo, 'PURCHASE', 'purchase_prefix');
    $date = !empty($data['date']) ? $data['date'] : date('Y-m-d');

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

    $supplierId = (int)($data['supplier_id'] ?? 1);

    $stmt = $pdo->prepare("
        INSERT INTO purchase_orders 
        (purchase_number, supplier_id, supplier_name, date, subtotal, tax_amount, discount_amount, total_amount, paid_amount, balance_amount, payment_status, status, remarks, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?)
    ");

    $stmt->execute([
        $purNumber,
        $supplierId,
        trim($data['supplier_name'] ?? 'General Supplier'),
        $date,
        $subtotal,
        $tax,
        $discount,
        $totalAmount,
        $paidAmount,
        $balanceAmount,
        $payStatus,
        trim($data['remarks'] ?? ''),
        1
    ]);

    $purchaseId = $pdo->lastInsertId();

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
            $purchaseId,
            $pId,
            $item['product_name'],
            $item['size'] ?? '',
            $qty,
            $rate,
            $itemTotal
        ]);

        // Stock Transaction: Purchase In -> INCREASES SALEABLE STOCK!
        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'PURCHASE',
            'PURCHASE',
            $purchaseId,
            $qty,
            0,
            $rate,
            "Supplier Purchase Order #{$purNumber}",
            1
        );
    }

    // Update supplier balance if balance > 0
    if ($balanceAmount > 0 && $supplierId > 0) {
        $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = current_balance + ? WHERE id = ?");
        $sUp->execute([$balanceAmount, $supplierId]);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_PURCHASE', 'PURCHASES', $purchaseId, null, ['purchase_number' => $purNumber, 'total_amount' => $totalAmount]);

    sendResponse(true, 'Purchase order saved & stock added successfully', [
        'purchase_id' => $purchaseId,
        'purchase_number' => $purNumber
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to save purchase: ' . $e->getMessage(), null, 500);
}
