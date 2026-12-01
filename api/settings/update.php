<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$settings = $data['settings'] ?? [];

if (empty($settings)) {
    sendResponse(false, 'No settings provided for update.', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("
    INSERT INTO settings (setting_key, setting_value) 
    VALUES (?, ?) 
    ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
");

foreach ($settings as $key => $val) {
    $stmt->execute([$key, is_array($val) ? json_encode($val) : (string)$val]);
}

logAudit($pdo, 1, 'Admin', 'UPDATE_SETTINGS', 'SETTINGS', null, null, $settings);
sendResponse(true, 'Settings updated successfully.');
