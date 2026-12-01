<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$returnReason = trim($data['return_reason'] ?? '');
$actionTaken = trim($data['action_taken'] ?? 'RESTOCK');

if (!$id) {
    sendResponse(false, 'Valid Return ID required for update.', null, 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT * FROM sales_returns WHERE id = ?");
$stmt->execute([$id]);
$existing = $stmt->fetch();

if (!$existing) {
    sendResponse(false, 'Return record not found.', null, 404);
}

try {
    $uStmt = $pdo->prepare("
        UPDATE sales_returns SET
            return_reason = ?,
            action_taken = ?
        WHERE id = ?
    ");
    $uStmt->execute([$returnReason, $actionTaken, $id]);

    logAudit($pdo, 1, 'Admin', 'UPDATE_RETURN', 'SALES_RETURNS', $id, null, ['return_reason' => $returnReason, 'action_taken' => $actionTaken]);

    sendResponse(true, "Sales return #{$existing['return_number']} updated successfully!");
} catch (Exception $e) {
    sendResponse(false, 'Failed to update sales return: ' . $e->getMessage(), null, 500);
}
