<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Invalid invoice ID', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("SELECT * FROM invoices WHERE id = ? FOR UPDATE");
    $stmt->execute([$id]);
    $invoice = $stmt->fetch();

    if (!$invoice) {
        throw new Exception("Invoice ID {$id} not found.");
    }

    if ($invoice['status'] === 'CANCELLED') {
        throw new Exception("Invoice #{$invoice['invoice_number']} is already cancelled.");
    }

    // 1. Fetch invoice items
    $itemsStmt = $pdo->prepare("SELECT * FROM invoice_items WHERE invoice_id = ?");
    $itemsStmt->execute([$id]);
    $items = $itemsStmt->fetchAll();

    // 2. Reverse stock transaction for each item
    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $qty = (int)$item['quantity'];

        $pStmt = $pdo->prepare("SELECT purchase_price FROM products WHERE id = ?");
        $pStmt->execute([$pId]);
        $costPrice = (float)$pStmt->fetchColumn();

        // Restore stock: Quantity IN = $qty
        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'ADJUSTMENT',
            'INVOICE_CANCEL',
            $id,
            $qty,
            0,
            $costPrice,
            "Reversal for cancelled Invoice #{$invoice['invoice_number']}",
            1
        );
    }

    // 3. Mark invoice as CANCELLED
    $up = $pdo->prepare("UPDATE invoices SET status = 'CANCELLED', updated_at = NOW() WHERE id = ?");
    $up->execute([$id]);

    // 4. Reverse customer balance if credit
    if ((float)$invoice['balance_amount'] > 0 && (int)$invoice['customer_id'] > 1) {
        $cUp = $pdo->prepare("UPDATE customers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
        $cUp->execute([(float)$invoice['balance_amount'], (int)$invoice['customer_id']]);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CANCEL_INVOICE', 'INVOICES', $id, ['status' => 'COMPLETED'], ['status' => 'CANCELLED']);

    sendResponse(true, "Invoice #{$invoice['invoice_number']} successfully cancelled and stock restored.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to cancel invoice: ' . $e->getMessage(), null, 500);
}
