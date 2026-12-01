<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$search = $_GET['search'] ?? '';
$status = $_GET['status'] ?? '';
$date = $_GET['date'] ?? '';

$sql = "SELECT * FROM invoices WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (invoice_number LIKE ? OR customer_name LIKE ? OR mobile LIKE ?)";
    $term = "%$search%";
    $params = [$term, $term, $term];
}

if (!empty($status)) {
    $sql .= " AND status = ?";
    $params[] = $status;
}

if (!empty($date)) {
    $sql .= " AND date = ?";
    $params[] = $date;
}

$sql .= " ORDER BY id DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$invoices = $stmt->fetchAll();

sendResponse(true, 'Invoices fetched', ['invoices' => $invoices]);
