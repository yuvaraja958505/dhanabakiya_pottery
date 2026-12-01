<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();

$items = $data['items'] ?? [];
if (empty($items)) {
    sendResponse(false, 'Cart is empty. Cannot process sale.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    // 1. Stock availability validation
    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $reqQty = (int)$item['quantity'];

        $st = $pdo->prepare("SELECT name, current_stock, purchase_price FROM products WHERE id = ? FOR UPDATE");
        $st->execute([$pId]);
        $prod = $st->fetch();

        if (!$prod) {
            throw new Exception("Product ID {$pId} does not exist.");
        }

        if ($prod['current_stock'] < $reqQty) {
            throw new Exception("Insufficient stock for '{$prod['name']}'. Available: {$prod['current_stock']}, Required: {$reqQty}");
        }
    }

    // 2. Generate Invoice Sequence
    $invNumber = getNextSequence($pdo, 'INVOICE', 'invoice_prefix');
    $date = date('Y-m-d');

    $subtotal = (float)($data['subtotal'] ?? 0);
    $discount = (float)($data['discount_amount'] ?? 0);
    $tax = (float)($data['tax_amount'] ?? 0);
    $roundOff = (float)($data['round_off'] ?? 0);
    $grandTotal = (float)($data['grand_total'] ?? 0);
    $paidAmount = (float)($data['paid_amount'] ?? $grandTotal);
    $balanceAmount = $grandTotal - $paidAmount;
    if ($balanceAmount < 0) $balanceAmount = 0;

    $payStatus = 'PAID';
    if ($paidAmount <= 0) {
        $payStatus = 'UNPAID';
    } elseif ($balanceAmount > 0) {
        $payStatus = 'PARTIAL';
    }

    $customerId = !empty($data['customer_id']) ? (int)$data['customer_id'] : 1;
    $quotationId = !empty($data['quotation_id']) ? (int)$data['quotation_id'] : null;

    // 3. Insert Invoice
    $invStmt = $pdo->prepare("
        INSERT INTO invoices 
        (invoice_number, quotation_id, customer_id, customer_name, company_name, mobile, billing_address, shipping_address, date, subtotal, discount_amount, tax_amount, round_off, grand_total, paid_amount, balance_amount, payment_status, payment_method, status, notes, terms, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?, ?)
    ");

    $invStmt->execute([
        $invNumber,
        $quotationId,
        $customerId,
        trim($data['customer_name'] ?? 'Walk-in Customer'),
        trim($data['company_name'] ?? ''),
        trim($data['mobile'] ?? '9999999999'),
        trim($data['billing_address'] ?? 'Manamadurai'),
        trim($data['shipping_address'] ?? 'Manamadurai'),
        $date,
        $subtotal,
        $discount,
        $tax,
        $roundOff,
        $grandTotal,
        $paidAmount,
        $balanceAmount,
        $payStatus,
        trim($data['payment_method'] ?? 'CASH'),
        trim($data['notes'] ?? ''),
        trim($data['terms'] ?? 'Thank you for choosing Dhanabakiya Pottery!'),
        1
    ]);

    $invoiceId = $pdo->lastInsertId();

    // 4. Insert Invoice Items & Execute Stock Out Ledgers
    $itemStmt = $pdo->prepare("
        INSERT INTO invoice_items 
        (invoice_id, product_id, product_code, product_name, size, quantity, rate, discount_amount, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $qty = (int)$item['quantity'];
        $rate = (float)$item['rate'];
        $itemDisc = (float)($item['discount_amount'] ?? 0);
        $itemTotal = (float)($item['total_amount'] ?? ($qty * $rate - $itemDisc));

        // Fetch purchase price for COGS ledger calculation
        $pStmt = $pdo->prepare("SELECT purchase_price FROM products WHERE id = ?");
        $pStmt->execute([$pId]);
        $costPrice = (float)$pStmt->fetchColumn();

        $itemStmt->execute([
            $invoiceId,
            $pId,
            $item['product_code'] ?? '',
            $item['product_name'] ?? '',
            $item['size'] ?? '',
            $qty,
            $rate,
            $itemDisc,
            $itemTotal
        ]);

        // Stock Out Transaction
        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'SALE',
            'INVOICE',
            $invoiceId,
            0,
            $qty,
            $costPrice,
            "POS Sale Invoice #{$invNumber}",
            1
        );
    }

    // 5. Update Customer Balance if credit/partial balance
    if ($balanceAmount > 0 && $customerId > 1) {
        $cUp = $pdo->prepare("UPDATE customers SET current_balance = current_balance + ? WHERE id = ?");
        $cUp->execute([$balanceAmount, $customerId]);
    }

    // 6. Handle Quotation Conversion Status
    if ($quotationId) {
        $qUp = $pdo->prepare("UPDATE quotations SET status = 'CONVERTED', converted_invoice_id = ? WHERE id = ?");
        $qUp->execute([$invoiceId, $quotationId]);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_INVOICE', 'INVOICES', $invoiceId, null, ['invoice_number' => $invNumber, 'grand_total' => $grandTotal]);

    sendResponse(true, 'Invoice generated successfully', [
        'invoice_id' => $invoiceId,
        'invoice_number' => $invNumber
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to process invoice: ' . $e->getMessage(), null, 500);
}
