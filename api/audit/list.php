<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$logs = $pdo->query("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200")->fetchAll();
sendResponse(true, 'Audit logs fetched', ['logs' => $logs]);
