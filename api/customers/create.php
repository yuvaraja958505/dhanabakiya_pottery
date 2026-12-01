<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$name = trim($data['name'] ?? '');
$mobile = trim($data['mobile'] ?? '');

if (empty($name) || empty($mobile)) {
    sendResponse(false, 'Customer Name and Mobile are required.', null, 400);
}

$pdo = getDB();

$count = (int)$pdo->query("SELECT COUNT(*) FROM customers")->fetchColumn() + 1;
$code = 'CUST-' . str_pad($count, 4, '0', STR_PAD_LEFT);

$stmt = $pdo->prepare("
    INSERT INTO customers 
    (customer_code, name, company, mobile, whatsapp, email, billing_address, shipping_address, gstin, credit_limit, opening_balance, current_balance) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        trim($data['billing_address'] ?? ''),
        trim($data['shipping_address'] ?? $data['billing_address'] ?? ''),
        trim($data['gstin'] ?? ''),
        (float)($data['credit_limit'] ?? 0),
        $openingBal,
        $openingBal
    ]);

    $id = $pdo->lastInsertId();
    logAudit($pdo, 1, 'Admin', 'CREATE_CUSTOMER', 'CUSTOMERS', $id, null, ['name' => $name, 'code' => $code]);

    sendResponse(true, 'Customer registered successfully', [
        'customer' => [
            'id' => $id,
            'customer_code' => $code,
            'name' => $name,
            'mobile' => $mobile
        ]
    ]);
} catch (Exception $e) {
    sendResponse(false, 'Failed to register customer: ' . $e->getMessage(), null, 500);
}
