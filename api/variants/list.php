<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$variants = $pdo->query("SELECT * FROM product_variants ORDER BY id ASC")->fetchAll();
sendResponse(true, 'Variants fetched', ['variants' => $variants]);
