<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$invoiceId = (int)($data['invoice_id'] ?? 0);
$items = $data['items'] ?? [];

if (!$invoiceId || empty($items)) {
    sendResponse(false, 'Invoice ID and return items are required.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    // 1. Fetch invoice info
    $invStmt = $pdo->prepare("SELECT * FROM invoices WHERE id = ? FOR UPDATE");
    $invStmt->execute([$invoiceId]);
    $invoice = $invStmt->fetch();

    if (!$invoice) {
        throw new Exception("Invoice ID {$invoiceId} not found.");
    }

    $retNumber = getNextSequence($pdo, 'RETURN', 'return_prefix');
    $retDate = date('Y-m-d');
    $totalReturnedQty = 0;
    $totalRefundAmount = 0.00;

    foreach ($items as $item) {
        $totalReturnedQty += (int)$item['return_qty'];
        $totalRefundAmount += ((int)$item['return_qty'] * (float)$item['item_price']);
    }

    // 2. Insert sales_returns
    $srStmt = $pdo->prepare("
        INSERT INTO sales_returns 
        (return_number, invoice_id, customer_id, return_date, total_returned_qty, total_refund_amount, return_reason, action_taken, remarks, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $srStmt->execute([
        $retNumber,
        $invoiceId,
        $invoice['customer_id'],
        $retDate,
        $totalReturnedQty,
        $totalRefundAmount,
        trim($data['return_reason'] ?? 'Broken / Defective during transit'),
        trim($data['action_taken'] ?? 'CREDIT_NOTE'),
        trim($data['remarks'] ?? ''),
        1
    ]);

    $returnId = $pdo->lastInsertId();

    // 3. Insert sales_return_items and execute exact stock ledger logic
    $sriStmt = $pdo->prepare("
        INSERT INTO sales_return_items 
        (return_id, product_id, product_name, size, original_qty, return_qty, condition_state, item_price, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $origQty = (int)$item['original_qty'];
        $retQty = (int)$item['return_qty'];
        $condition = strtoupper(trim($item['condition_state'] ?? 'GOOD'));
        $price = (float)$item['item_price'];
        $itemTotal = $retQty * $price;

        if ($retQty <= 0) continue;

        $sriStmt->execute([
            $returnId,
            $pId,
            $item['product_name'],
            $item['size'] ?? '',
            $origQty,
            $retQty,
            $condition,
            $price,
            $itemTotal
        ]);

        $pStmt = $pdo->prepare("SELECT purchase_price FROM products WHERE id = ?");
        $pStmt->execute([$pId]);
        $costPrice = (float)$pStmt->fetchColumn();

        // Step A: Record RETURN IN -> Adds to saleable stock first
        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'SALES_RETURN',
            'SALES_RETURN',
            $returnId,
            $retQty,
            0,
            $costPrice,
            "Customer Return for Inv #{$invoice['invoice_number']} [Condition: {$condition}]",
            1
        );

        // Step B: If BROKEN or DAMAGED -> Record DAMAGE OUT -> Removes from saleable stock and adds to damaged_stock!
        if ($condition === 'BROKEN' || $condition === 'DAMAGED') {
            $dmgNumber = getNextSequence($pdo, 'DAMAGE', 'damage_prefix');
            $dmgLoss = $retQty * $costPrice;

            $dmgIns = $pdo->prepare("
                INSERT INTO damage_records 
                (damage_number, date, product_id, return_id, invoice_id, quantity, estimated_loss, reason, condition_note, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $dmgIns->execute([
                $dmgNumber,
                $retDate,
                $pId,
                $returnId,
                $invoiceId,
                $retQty,
                $dmgLoss,
                $data['return_reason'] ?? 'Broken during transit',
                "Item condition: {$condition}",
                1
            ]);

            recordStockTransaction(
                $pdo,
                $pId,
                1,
                'BROKEN',
                'DAMAGE_RECORD',
                $pdo->lastInsertId(),
                0,
                $retQty,
                $costPrice,
                "Broken/Damaged Item Transfer to Damaged Stock from Return #{$retNumber}",
                1
            );
        }
    }

    // 4. Create Credit Note if requested
    if (($data['action_taken'] ?? '') === 'CREDIT_NOTE' && $invoice['customer_id'] > 0) {
        $cnNumber = 'CN-' . str_pad($returnId, 6, '0', STR_PAD_LEFT);
        $cnStmt = $pdo->prepare("
            INSERT INTO credit_notes (credit_note_number, customer_id, return_id, date, amount, status)
            VALUES (?, ?, ?, ?, ?, 'OPEN')
        ");
        $cnStmt->execute([
            $cnNumber,
            $invoice['customer_id'],
            $returnId,
            $retDate,
            $totalRefundAmount
        ]);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_RETURN', 'RETURNS', $returnId, null, ['return_number' => $retNumber, 'returned_qty' => $totalReturnedQty]);

    sendResponse(true, "Return #{$retNumber} recorded successfully. Stock ledgers updated.", [
        'return_id' => $returnId,
        'return_number' => $retNumber
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Return processing failed: ' . $e->getMessage(), null, 500);
}
