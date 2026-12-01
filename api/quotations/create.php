<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$items = $data['items'] ?? [];

if (empty($items)) {
    sendResponse(false, 'Quotations must contain at least 1 item.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $qNumber = getNextSequence($pdo, 'QUOTATION', 'quotation_prefix');
    $date = date('Y-m-d');
    $validUntil = date('Y-m-d', strtotime('+30 days'));

    $subtotal = (float)($data['subtotal'] ?? 0);
    $discount = (float)($data['discount_amount'] ?? 0);
    $tax = (float)($data['tax_amount'] ?? 0);
    $grandTotal = (float)($data['grand_total'] ?? 0);

    $stmt = $pdo->prepare("
        INSERT INTO quotations 
        (quotation_number, customer_id, customer_name, company_name, mobile, billing_address, shipping_address, place_of_supply, date, valid_until, subtotal, discount_amount, tax_amount, grand_total, status, notes, terms, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SENT', ?, ?, ?)
    ");

    $stmt->execute([
        $qNumber,
        !empty($data['customer_id']) ? (int)$data['customer_id'] : null,
        trim($data['customer_name'] ?? 'Guest Customer'),
        trim($data['company_name'] ?? ''),
        trim($data['mobile'] ?? ''),
        trim($data['billing_address'] ?? ''),
        trim($data['shipping_address'] ?? ''),
        trim($data['place_of_supply'] ?? 'Tamil Nadu (33)'),
        $date,
        $validUntil,
        $subtotal,
        $discount,
        $tax,
        $grandTotal,
        trim($data['notes'] ?? ''),
        trim($data['terms'] ?? 'Quotation valid for 30 days.'),
        1
    ]);

    $quotationId = $pdo->lastInsertId();

    $itemStmt = $pdo->prepare("
        INSERT INTO quotation_items 
        (quotation_id, product_id, product_name, size, quantity, unit_price, discount_amount, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $itemStmt->execute([
            $quotationId,
            (int)$item['product_id'],
            $item['product_name'],
            $item['size'] ?? '',
            (int)$item['quantity'],
            (float)$item['unit_price'],
            (float)($item['discount_amount'] ?? 0),
            (float)$item['total_amount']
        ]);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_QUOTATION', 'QUOTATIONS', $quotationId, null, ['quotation_number' => $qNumber]);

    sendResponse(true, 'Quotation generated successfully', [
        'quotation_id' => $quotationId,
        'quotation_number' => $qNumber
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to create quotation: ' . $e->getMessage(), null, 500);
}
