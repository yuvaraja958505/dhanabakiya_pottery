<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

// Check Authorization header for session token if PHP session cookie is empty
$headers = function_exists('getallheaders') ? getallheaders() : [];
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (empty($_COOKIE['PHPSESSID']) && preg_match('/Bearer\s+(\S+)/i', $authHeader, $matches)) {
    session_id($matches[1]);
}

session_start();

$userId = $_SESSION['user_id'] ?? null;

if (!$userId) {
    sendResponse(false, 'User not authenticated.', null, 401);
}

$pdo = getDB();
$stmt = $pdo->prepare("SELECT id, username, full_name, email, phone, role, status, last_login FROM users WHERE id = ? AND status = 'ACTIVE'");
$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user) {
    sendResponse(false, 'User not found or inactive.', null, 401);
}

sendResponse(true, 'User authenticated', ['user' => $user]);
