<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$sql = "
    SELECT d.*, p.name as product_name, p.product_code, p.selling_price
    FROM damage_records d
    JOIN products p ON d.product_id = p.id
    ORDER BY d.id DESC
";
$damages = $pdo->query($sql)->fetchAll();
sendResponse(true, 'Damage records fetched', ['damages' => $damages]);
