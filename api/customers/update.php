<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);
$name = trim($data['name'] ?? '');
$mobile = trim($data['mobile'] ?? '');

if (!$id || empty($name) || empty($mobile)) {
    sendResponse(false, 'Customer ID, Name, and Mobile are required.', null, 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
$stmt->execute([$id]);
$existing = $stmt->fetch();

if (!$existing) {
    sendResponse(false, 'Customer record not found.', null, 404);
}

try {
    $uStmt = $pdo->prepare("
        UPDATE customers SET
            name = ?,
            company = ?,
            mobile = ?,
            whatsapp = ?,
            email = ?,
            address = ?,
            city = ?,
            state = ?,
            pincode = ?,
            gstin = ?,
            status = ?,
            updated_at = NOW()
        WHERE id = ?
    ");

    $uStmt->execute([
        $name,
        trim($data['company'] ?? ''),
        $mobile,
        trim($data['whatsapp'] ?? $mobile),
        trim($data['email'] ?? ''),
        trim($data['address'] ?? ''),
        trim($data['city'] ?? ''),
        trim($data['state'] ?? ''),
        trim($data['pincode'] ?? ''),
        trim($data['gstin'] ?? ''),
        $data['status'] ?? 'ACTIVE',
        $id
    ]);

    logAudit($pdo, 1, 'Admin', 'UPDATE_CUSTOMER', 'CUSTOMERS', $id, ['name' => $existing['name']], ['name' => $name, 'mobile' => $mobile]);

    sendResponse(true, "Customer '{$name}' details updated successfully!");
} catch (Exception $e) {
    sendResponse(false, 'Failed to update customer: ' . $e->getMessage(), null, 500);
}
