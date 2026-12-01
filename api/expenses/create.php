<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$categoryId = (int)($data['category_id'] ?? 0);
$amount = (float)($data['amount'] ?? 0);

if (!$categoryId || $amount <= 0) {
    sendResponse(false, 'Expense Category and valid amount required.', null, 400);
}

$pdo = getDB();
$expNumber = 'EXP-' . date('Y') . '-' . str_pad($pdo->query("SELECT COUNT(*) FROM expenses")->fetchColumn() + 1, 5, '0', STR_PAD_LEFT);
$date = !empty($data['date']) ? $data['date'] : date('Y-m-d');

$stmt = $pdo->prepare("
    INSERT INTO expenses 
    (expense_number, category_id, date, amount, payment_mode, description, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
");

try {
    $stmt->execute([
        $expNumber,
        $categoryId,
        $date,
        $amount,
        trim($data['payment_mode'] ?? 'CASH'),
        trim($data['description'] ?? ''),
        1
    ]);

    $id = $pdo->lastInsertId();
    logAudit($pdo, 1, 'Admin', 'CREATE_EXPENSE', 'EXPENSES', $id, null, ['amount' => $amount, 'category' => $categoryId]);

    sendResponse(true, "Expense #{$expNumber} registered.", ['id' => $id]);
} catch (Exception $e) {
    sendResponse(false, 'Expense creation failed: ' . $e->getMessage(), null, 500);
}
