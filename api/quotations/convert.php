<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$quotationId = (int)($data['quotation_id'] ?? 0);

if (!$quotationId) {
    sendResponse(false, 'Invalid quotation ID.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $qStmt = $pdo->prepare("SELECT * FROM quotations WHERE id = ? FOR UPDATE");
    $qStmt->execute([$quotationId]);
    $q = $qStmt->fetch();

    if (!$q) {
        throw new Exception("Quotation ID {$quotationId} not found.");
    }

    if ($q['status'] === 'CONVERTED') {
        throw new Exception("Quotation #{$q['quotation_number']} has already been converted to Invoice #{$q['converted_invoice_id']}.");
    }

    // Fetch quotation items
    $qiStmt = $pdo->prepare("SELECT * FROM quotation_items WHERE quotation_id = ?");
    $qiStmt->execute([$quotationId]);
    $qItems = $qiStmt->fetchAll();

    // Check stock for all items first
    foreach ($qItems as $qi) {
        $pId = (int)$qi['product_id'];
        $qty = (int)$qi['quantity'];

        $st = $pdo->prepare("SELECT name, current_stock FROM products WHERE id = ? FOR UPDATE");
        $st->execute([$pId]);
        $prod = $st->fetch();

        if (!$prod || $prod['current_stock'] < $qty) {
            $avail = $prod ? $prod['current_stock'] : 0;
            throw new Exception("Insufficient stock for '{$qi['product_name']}'. Available: {$avail}, Required: {$qty}");
        }
    }

    // Generate Invoice
    $invNumber = getNextSequence($pdo, 'INVOICE', 'invoice_prefix');
    $date = date('Y-m-d');

    $invStmt = $pdo->prepare("
        INSERT INTO invoices 
        (invoice_number, quotation_id, customer_id, customer_name, company_name, mobile, billing_address, shipping_address, date, subtotal, discount_amount, tax_amount, grand_total, paid_amount, balance_amount, payment_status, payment_method, status, notes, terms, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, 'PAID', 'CASH', 'COMPLETED', ?, ?, ?)
    ");

    $invStmt->execute([
        $invNumber,
        $quotationId,
        $q['customer_id'],
        $q['customer_name'],
        $q['company_name'],
        $q['mobile'],
        $q['billing_address'],
        $q['shipping_address'],
        $date,
        $q['subtotal'],
        $q['discount_amount'],
        $q['tax_amount'],
        $q['grand_total'],
        $q['grand_total'],
        'Converted from Quotation ' . $q['quotation_number'],
        $q['terms'],
        1
    ]);

    $invoiceId = $pdo->lastInsertId();

    // Insert Invoice items & Stock transaction out
    $iiStmt = $pdo->prepare("
        INSERT INTO invoice_items 
        (invoice_id, product_id, product_code, product_name, size, quantity, rate, discount_amount, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($qItems as $qi) {
        $pId = (int)$qi['product_id'];
        $qty = (int)$qi['quantity'];

        $pStmt = $pdo->prepare("SELECT product_code, purchase_price FROM products WHERE id = ?");
        $pStmt->execute([$pId]);
        $pInfo = $pStmt->fetch();

        $iiStmt->execute([
            $invoiceId,
            $pId,
            $pInfo['product_code'] ?? '',
            $qi['product_name'],
            $qi['size'],
            $qty,
            $qi['unit_price'],
            $qi['discount_amount'],
            $qi['total_amount']
        ]);

        recordStockTransaction(
            $pdo,
            $pId,
            1,
            'SALE',
            'INVOICE',
            $invoiceId,
            0,
            $qty,
            (float)($pInfo['purchase_price'] ?? 0),
            "Stock Out via Quotation Conversion #{$q['quotation_number']} -> Invoice #{$invNumber}",
            1
        );
    }

    // Lock quotation status
    $qUp = $pdo->prepare("UPDATE quotations SET status = 'CONVERTED', converted_invoice_id = ? WHERE id = ?");
    $qUp->execute([$invoiceId, $quotationId]);

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CONVERT_QUOTATION', 'QUOTATIONS', $quotationId, ['status' => 'SENT'], ['status' => 'CONVERTED', 'invoice_id' => $invoiceId]);

    sendResponse(true, "Quotation #{$q['quotation_number']} converted to Invoice #{$invNumber}", [
        'invoice_id' => $invoiceId,
        'invoice_number' => $invNumber
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Conversion failed: ' . $e->getMessage(), null, 500);
}
