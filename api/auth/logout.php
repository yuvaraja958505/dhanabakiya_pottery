<?php
require_once __DIR__ . '/../config/cors.php';

$headers = function_exists('getallheaders') ? getallheaders() : [];
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (empty($_COOKIE['PHPSESSID']) && preg_match('/Bearer\s+(\S+)/i', $authHeader, $matches)) {
    session_id($matches[1]);
}

session_start();
$_SESSION = [];
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}
session_destroy();

sendResponse(true, 'Logged out successfully');
