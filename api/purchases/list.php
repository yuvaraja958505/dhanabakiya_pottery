<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$search = $_GET['search'] ?? '';
$sql = "SELECT * FROM purchase_orders WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (purchase_number LIKE ? OR supplier_name LIKE ?)";
    $term = "%$search%";
    $params = [$term, $term];
}

$sql .= " ORDER BY id DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$purchases = $stmt->fetchAll();

sendResponse(true, 'Purchases fetched', ['purchases' => $purchases]);
