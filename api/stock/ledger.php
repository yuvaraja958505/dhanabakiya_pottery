<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$productId = $_GET['product_id'] ?? '';
$type = $_GET['transaction_type'] ?? '';

$sql = "
    SELECT st.*, p.name as product_name, p.product_code
    FROM stock_transactions st
    JOIN products p ON st.product_id = p.id
    WHERE 1=1
";
$params = [];

if (!empty($productId)) {
    $sql .= " AND st.product_id = ?";
    $params[] = $productId;
}

if (!empty($type)) {
    $sql .= " AND st.transaction_type = ?";
    $params[] = $type;
}

$sql .= " ORDER BY st.id DESC LIMIT 200";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$transactions = $stmt->fetchAll();

sendResponse(true, 'Stock transactions ledger fetched', ['transactions' => $transactions]);
