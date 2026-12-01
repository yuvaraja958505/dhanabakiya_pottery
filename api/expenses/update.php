<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$categoryId = (int)($data['category_id'] ?? 0);
$amount = (float)($data['amount'] ?? 0);
$date = !empty($data['date']) ? $data['date'] : date('Y-m-d');
$paymentMode = trim($data['payment_mode'] ?? 'CASH');
$description = trim($data['description'] ?? '');

if (!$id || !$categoryId || $amount <= 0) {
    sendResponse(false, 'Expense ID, Category, and positive amount required.', null, 400);
}

$pdo = getDB();

// Verify expense existence
$stmt = $pdo->prepare("SELECT * FROM expenses WHERE id = ?");
$stmt->execute([$id]);
$existing = $stmt->fetch();

if (!$existing) {
    sendResponse(false, 'Expense record not found.', null, 404);
}

try {
    $uStmt = $pdo->prepare("
        UPDATE expenses 
        SET category_id = ?, date = ?, amount = ?, payment_mode = ?, description = ?
        WHERE id = ?
    ");
    $uStmt->execute([$categoryId, $date, $amount, $paymentMode, $description, $id]);

    logAudit($pdo, 1, 'Admin', 'UPDATE_EXPENSE', 'EXPENSES', $id, 
        ['amount' => $existing['amount'], 'category_id' => $existing['category_id']], 
        ['amount' => $amount, 'category_id' => $categoryId, 'description' => $description]
    );

    sendResponse(true, "Expense #{$existing['expense_number']} updated successfully.");
} catch (Exception $e) {
    sendResponse(false, 'Failed to update expense: ' . $e->getMessage(), null, 500);
}
