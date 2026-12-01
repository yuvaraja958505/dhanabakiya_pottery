<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$search = $_GET['search'] ?? '';
$sql = "SELECT * FROM quotations WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (quotation_number LIKE ? OR customer_name LIKE ? OR mobile LIKE ?)";
    $term = "%$search%";
    $params = [$term, $term, $term];
}

$sql .= " ORDER BY id DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$quotations = $stmt->fetchAll();

sendResponse(true, 'Quotations fetched', ['quotations' => $quotations]);
