<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$sql = "
    SELECT sr.*, i.invoice_number, c.name as customer_name
    FROM sales_returns sr
    LEFT JOIN invoices i ON sr.invoice_id = i.id
    LEFT JOIN customers c ON sr.customer_id = c.id
    ORDER BY sr.id DESC
";
$returns = $pdo->query($sql)->fetchAll();

// Fetch items for each return
foreach ($returns as &$ret) {
    $sStmt = $pdo->prepare("SELECT * FROM sales_return_items WHERE return_id = ?");
    $sStmt->execute([$ret['id']]);
    $ret['items'] = $sStmt->fetchAll();
}

sendResponse(true, 'Sales returns fetched', ['returns' => $returns]);
