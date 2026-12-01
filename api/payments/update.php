<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$newAmount = (float)($data['amount'] ?? 0);
$paymentMode = trim($data['payment_mode'] ?? 'CASH');
$paymentDate = !empty($data['payment_date']) ? $data['payment_date'] : date('Y-m-d');
$notes = trim($data['notes'] ?? '');

if (!$id || $newAmount <= 0) {
    sendResponse(false, 'Valid Payment ID and positive amount required.', null, 400);
}

$pdo = getDB();

// Fetch existing payment record
$stmt = $pdo->prepare("SELECT * FROM payments WHERE id = ?");
$stmt->execute([$id]);
$payment = $stmt->fetch();

if (!$payment) {
    sendResponse(false, 'Payment record not found.', null, 404);
}

$oldAmount = (float)$payment['amount'];
$partyType = $payment['party_type'];
$partyId = (int)$payment['party_id'];
$refType = $payment['reference_type'];
$refId = $payment['reference_id'];
$amountDiff = $newAmount - $oldAmount;

$pdo->beginTransaction();

try {
    // 1. Update Payment Record
    $uStmt = $pdo->prepare("
        UPDATE payments 
        SET amount = ?, payment_mode = ?, payment_date = ?, notes = ?
        WHERE id = ?
    ");
    $uStmt->execute([$newAmount, $paymentMode, $paymentDate, $notes, $id]);

    // 2. Adjust Party Balances if amount changed
    if ($amountDiff != 0) {
        if ($partyType === 'CUSTOMER' && $partyId) {
            // If amount increased, reduce balance further; if decreased, increase balance
            $cUp = $pdo->prepare("UPDATE customers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
            $cUp->execute([$amountDiff, $partyId]);

            if ($refType === 'INVOICE' && $refId) {
                $iUp = $pdo->prepare("
                    UPDATE invoices SET 
                        paid_amount = GREATEST(0, paid_amount + ?),
                        balance_amount = GREATEST(0, grand_total - (paid_amount + ?)),
                        payment_status = IF(grand_total <= (paid_amount + ?), 'PAID', IF((paid_amount + ?) > 0, 'PARTIAL', 'UNPAID'))
                    WHERE id = ?
                ");
                $iUp->execute([$amountDiff, $amountDiff, $amountDiff, $amountDiff, $refId]);
            }
        } elseif ($partyType === 'SUPPLIER' && $partyId) {
            $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?");
            $sUp->execute([$amountDiff, $partyId]);

            if ($refType === 'PURCHASE' && $refId) {
                $pUp = $pdo->prepare("
                    UPDATE purchase_orders SET 
                        paid_amount = GREATEST(0, paid_amount + ?),
                        balance_amount = GREATEST(0, total_amount - (paid_amount + ?)),
                        payment_status = IF(total_amount <= (paid_amount + ?), 'PAID', IF((paid_amount + ?) > 0, 'PARTIAL', 'UNPAID'))
                    WHERE id = ?
                ");
                $pUp->execute([$amountDiff, $amountDiff, $amountDiff, $amountDiff, $refId]);
            }
        }
    }

    $pdo->commit();

    logAudit($pdo, 1, 'Admin', 'EDIT_PAYMENT', 'PAYMENTS', $id, ['amount' => $oldAmount], ['amount' => $newAmount, 'notes' => $notes]);

    sendResponse(true, "Payment record #{$payment['payment_number']} updated successfully.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to update payment: ' . $e->getMessage(), null, 500);
}
