<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$startDate = $_GET['start_date'] ?? date('Y-m-01');
$endDate = $_GET['end_date'] ?? date('Y-m-d');

$sql = "
    SELECT i.*, c.name as customer_name_ref
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    WHERE i.date BETWEEN ? AND ? AND i.status = 'COMPLETED'
    ORDER BY i.date DESC, i.id DESC
";
$stmt = $pdo->prepare($sql);
$stmt->execute([$startDate, $endDate]);
$invoices = $stmt->fetchAll();

$summary = $pdo->prepare("
    SELECT 
        COUNT(*) as total_invoices,
        COALESCE(SUM(subtotal), 0) as gross_sales,
        COALESCE(SUM(discount_amount), 0) as total_discount,
        COALESCE(SUM(grand_total), 0) as net_sales,
        COALESCE(SUM(paid_amount), 0) as collected_amount,
        COALESCE(SUM(balance_amount), 0) as outstanding_amount
    FROM invoices
    WHERE date BETWEEN ? AND ? AND status = 'COMPLETED'
");
$summary->execute([$startDate, $endDate]);
$totals = $summary->fetch();

sendResponse(true, 'Sales report loaded', [
    'invoices' => $invoices,
    'summary' => $totals,
    'start_date' => $startDate,
    'end_date' => $endDate
]);
