<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();

try {
    $pdo->exec("ALTER TABLE settings MODIFY setting_value LONGTEXT NULL");
} catch (Exception $e) {
    // Ignore if already LONGTEXT
}

$rows = $pdo->query("SELECT setting_key, setting_value, setting_group, description FROM settings")->fetchAll();
$settings = [];
foreach ($rows as $r) {
    $settings[$r['setting_key']] = $r['setting_value'];
}
sendResponse(true, 'Settings loaded', [
    'settings' => $settings,
    'raw' => $rows
]);

