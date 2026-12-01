<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$users = $pdo->query("SELECT id, username, full_name, email, phone, role, status, last_login, created_at FROM users ORDER BY id ASC")->fetchAll();
sendResponse(true, 'Users fetched', ['users' => $users]);
