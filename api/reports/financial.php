<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$startDate = $_GET['start_date'] ?? date('Y-m-01');
$endDate = $_GET['end_date'] ?? date('Y-m-d');

// 1. Gross Sales & Net Sales
$sStmt = $pdo->prepare("
    SELECT 
        COALESCE(SUM(subtotal), 0) as gross_sales,
        COALESCE(SUM(discount_amount), 0) as total_discounts,
        COALESCE(SUM(grand_total), 0) as net_sales
    FROM invoices 
    WHERE date BETWEEN ? AND ? AND status = 'COMPLETED'
");
$sStmt->execute([$startDate, $endDate]);
$sales = $sStmt->fetch();

// 2. Total Sales Returns
$rStmt = $pdo->prepare("SELECT COALESCE(SUM(total_refund_amount), 0) FROM sales_returns WHERE return_date BETWEEN ? AND ?");
$rStmt->execute([$startDate, $endDate]);
$totalReturns = (float)$rStmt->fetchColumn();

// 3. COGS Calculation
$cogsStmt = $pdo->prepare("
    SELECT COALESCE(SUM(ii.quantity * p.purchase_price), 0) as cogs 
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    JOIN products p ON ii.product_id = p.id
    WHERE i.date BETWEEN ? AND ? AND i.status = 'COMPLETED'
");
$cogsStmt->execute([$startDate, $endDate]);
$cogs = (float)$cogsStmt->fetchColumn();

// 4. Expenses
$eStmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE date BETWEEN ? AND ?");
$eStmt->execute([$startDate, $endDate]);
$totalExpenses = (float)$eStmt->fetchColumn();

// 5. Damaged Stock Losses
$dStmt = $pdo->prepare("SELECT COALESCE(SUM(estimated_loss), 0) FROM damage_records WHERE date BETWEEN ? AND ?");
$dStmt->execute([$startDate, $endDate]);
$totalDamageLoss = (float)$dStmt->fetchColumn();

$adjustedNetSales = (float)$sales['net_sales'] - $totalReturns;
$grossProfit = $adjustedNetSales - $cogs;
$netProfit = $grossProfit - $totalExpenses - $totalDamageLoss;

sendResponse(true, 'Financial P&L Statement calculated', [
    'period' => ['start_date' => $startDate, 'end_date' => $endDate],
    'gross_sales' => (float)$sales['gross_sales'],
    'discounts' => (float)$sales['total_discounts'],
    'returns' => $totalReturns,
    'net_sales' => $adjustedNetSales,
    'cogs' => $cogs,
    'gross_profit' => $grossProfit,
    'expenses' => $totalExpenses,
    'damage_loss' => $totalDamageLoss,
    'net_profit' => $netProfit
]);
