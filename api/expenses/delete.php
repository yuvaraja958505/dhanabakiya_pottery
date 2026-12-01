<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if (!$id) {
    sendResponse(false, 'Valid Expense ID required for deletion.', null, 400);
}

$pdo = getDB();

// Fetch expense details for audit logging
$stmt = $pdo->prepare("SELECT * FROM expenses WHERE id = ?");
$stmt->execute([$id]);
$expense = $stmt->fetch();

if (!$expense) {
    sendResponse(false, 'Expense record not found.', null, 404);
}

try {
    $dStmt = $pdo->prepare("DELETE FROM expenses WHERE id = ?");
    $dStmt->execute([$id]);

    logAudit($pdo, 1, 'Admin', 'DELETE_EXPENSE', 'EXPENSES', $id, 
        ['expense_number' => $expense['expense_number'], 'amount' => $expense['amount']], null
    );

    sendResponse(true, "Expense #{$expense['expense_number']} deleted successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to delete expense: ' . $e->getMessage(), null, 500);
}
