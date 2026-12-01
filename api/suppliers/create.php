<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$name = trim($data['name'] ?? '');
$mobile = trim($data['mobile'] ?? '');

if (empty($name) || empty($mobile)) {
    sendResponse(false, 'Supplier Name and Mobile are required.', null, 400);
}

$pdo = getDB();
$count = (int)$pdo->query("SELECT COUNT(*) FROM suppliers")->fetchColumn() + 1;
$code = 'SUPP-' . str_pad($count, 4, '0', STR_PAD_LEFT);

$stmt = $pdo->prepare("
    INSERT INTO suppliers 
    (supplier_code, name, company, mobile, whatsapp, email, address, gstin, opening_balance, current_balance) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$openingBal = (float)($data['opening_balance'] ?? 0);

try {
    $stmt->execute([
        $code,
        $name,
        trim($data['company'] ?? ''),
        $mobile,
        trim($data['whatsapp'] ?? $mobile),
        trim($data['email'] ?? ''),
        trim($data['address'] ?? ''),
        trim($data['gstin'] ?? ''),
        $openingBal,
        $openingBal
    ]);

    $id = $pdo->lastInsertId();
    logAudit($pdo, 1, 'Admin', 'CREATE_SUPPLIER', 'SUPPLIERS', $id, null, ['name' => $name, 'code' => $code]);

    sendResponse(true, 'Supplier registered successfully', ['id' => $id, 'supplier_code' => $code]);
} catch (Exception $e) {
    sendResponse(false, 'Failed to register supplier: ' . $e->getMessage(), null, 500);
}
