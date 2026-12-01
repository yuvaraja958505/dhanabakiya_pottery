<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$username = trim($data['username'] ?? '');
$password = trim($data['password'] ?? '');
$fullName = trim($data['full_name'] ?? '');
$role = strtoupper(trim($data['role'] ?? 'CASHIER'));

if (empty($username) || empty($password) || empty($fullName)) {
    sendResponse(false, 'Username, password, and full name are required.', null, 400);
}

$pdo = getDB();
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("
    INSERT INTO users (username, password_hash, full_name, email, phone, role, status)
    VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
");

try {
    $stmt->execute([
        $username,
        $hash,
        $fullName,
        trim($data['email'] ?? ''),
        trim($data['phone'] ?? ''),
        $role
    ]);

    $id = $pdo->lastInsertId();
    logAudit($pdo, 1, 'Admin', 'CREATE_USER', 'USERS', $id, null, ['username' => $username, 'role' => $role]);

    sendResponse(true, 'User account created successfully.', ['id' => $id]);
} catch (Exception $e) {
    sendResponse(false, 'Username already exists or database error.', null, 400);
}
