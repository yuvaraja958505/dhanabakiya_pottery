<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$search = $_GET['search'] ?? '';
$sql = "SELECT * FROM suppliers WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (name LIKE ? OR company LIKE ? OR mobile LIKE ? OR supplier_code LIKE ?)";
    $term = "%$search%";
    $params = [$term, $term, $term, $term];
}

$sql .= " ORDER BY id DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$suppliers = $stmt->fetchAll();

sendResponse(true, 'Suppliers fetched', ['suppliers' => $suppliers]);
