<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Payment ID required for removal.', null, 400);
}

$pdo = getDB();

// Fetch existing payment record
$stmt = $pdo->prepare("SELECT * FROM payments WHERE id = ?");
$stmt->execute([$id]);
$payment = $stmt->fetch();

if (!$payment) {
    sendResponse(false, 'Payment record not found.', null, 404);
}

$amount = (float)$payment['amount'];
$partyType = $payment['party_type'];
$partyId = (int)$payment['party_id'];
$refType = $payment['reference_type'];
$refId = $payment['reference_id'];
$payNum = $payment['payment_number'];

$pdo->beginTransaction();

try {
    // 1. Revert Customer / Supplier Outstanding Balances
    if ($partyType === 'CUSTOMER' && $partyId) {
        $cUp = $pdo->prepare("UPDATE customers SET current_balance = current_balance + ? WHERE id = ?");
        $cUp->execute([$amount, $partyId]);

        if ($refType === 'INVOICE' && $refId) {
            $iUp = $pdo->prepare("
                UPDATE invoices SET 
                    paid_amount = GREATEST(0, paid_amount - ?),
                    balance_amount = GREATEST(0, grand_total - (paid_amount - ?)),
                    payment_status = IF((paid_amount - ?) <= 0, 'UNPAID', IF(grand_total <= (paid_amount - ?), 'PAID', 'PARTIAL'))
                WHERE id = ?
            ");
            $iUp->execute([$amount, $amount, $amount, $amount, $refId]);
        }
    } elseif ($partyType === 'SUPPLIER' && $partyId) {
        $sUp = $pdo->prepare("UPDATE suppliers SET current_balance = current_balance + ? WHERE id = ?");
        $sUp->execute([$amount, $partyId]);

        if ($refType === 'PURCHASE' && $refId) {
            $pUp = $pdo->prepare("
                UPDATE purchase_orders SET 
                    paid_amount = GREATEST(0, paid_amount - ?),
                    balance_amount = GREATEST(0, total_amount - (paid_amount - ?)),
                    payment_status = IF((paid_amount - ?) <= 0, 'UNPAID', IF(total_amount <= (paid_amount - ?), 'PAID', 'PARTIAL'))
                WHERE id = ?
            ");
            $pUp->execute([$amount, $amount, $amount, $amount, $refId]);
        }
    }

    // 2. Delete Payment Record
    $dStmt = $pdo->prepare("DELETE FROM payments WHERE id = ?");
    $dStmt->execute([$id]);

    $pdo->commit();

    logAudit($pdo, 1, 'Admin', 'REMOVE_PAYMENT', 'PAYMENTS', $id, ['payment_number' => $payNum, 'amount' => $amount], null);

    sendResponse(true, "Payment receipt #{$payNum} deleted and balances reverted successfully.");
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to delete payment record: ' . $e->getMessage(), null, 500);
}
