<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$amount = (float)($data['amount'] ?? 0);
$partyType = strtoupper(trim($data['party_type'] ?? 'CUSTOMER'));
$partyId = (int)($data['party_id'] ?? 0);

if ($amount <= 0 || !$partyId) {
    sendResponse(false, 'Party ID and valid payment amount required.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $payNumber = getNextSequence($pdo, 'PAYMENT', 'invoice_prefix');
    $date = !empty($data['payment_date']) ? $data['payment_date'] : date('Y-m-d');
    $refType = trim($data['reference_type'] ?? 'CUSTOMER_BALANCE');
    $refId = !empty($data['reference_id']) ? (int)$data['reference_id'] : null;

    $stmt = $pdo->prepare("
        INSERT INTO payments 
        (payment_number, reference_type, reference_id, party_type, party_id, payment_date, amount, payment_mode, notes, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $payNumber,
        $refType,
        $refId,
        $partyType,
        $partyId,
        $date,
        $amount,
        trim($data['payment_mode'] ?? 'CASH'),
        trim($data['notes'] ?? ''),
        1
    ]);

    // Update Customer / Supplier Outstanding Balances
    if ($partyType === 'CUSTOMER') {
        $cUp = $pdo->prepare("UPDATE customers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
        $cUp->execute([$amount, $partyId]);

        if ($refType === 'INVOICE' && $refId) {
            $iUp = $pdo->prepare("
                UPDATE invoices SET 
                    paid_amount = paid_amount + ?,
                    balance_amount = GREATEST(0, grand_total - (paid_amount + ?)),
                    payment_status = IF(grand_total <= (paid_amount + ?), 'PAID', 'PARTIAL')
                WHERE id = ?
            ");
            $iUp->execute([$amount, $amount, $amount, $refId]);
        }
    } elseif ($partyType === 'SUPPLIER') {
        $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
        $sUp->execute([$amount, $partyId]);

        if ($refType === 'PURCHASE' && $refId) {
            $pUp = $pdo->prepare("
                UPDATE purchase_orders SET 
                    paid_amount = paid_amount + ?,
                    balance_amount = GREATEST(0, total_amount - (paid_amount + ?)),
                    payment_status = IF(total_amount <= (paid_amount + ?), 'PAID', 'PARTIAL')
                WHERE id = ?
            ");
            $pUp->execute([$amount, $amount, $amount, $refId]);
        }
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'RECORD_PAYMENT', 'PAYMENTS', $pdo->lastInsertId(), null, ['amount' => $amount, 'party' => $partyType]);

    sendResponse(true, "Payment receipt #{$payNumber} created successfully.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Payment failed: ' . $e->getMessage(), null, 500);
}
