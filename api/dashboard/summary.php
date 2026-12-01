<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$filter = strtoupper($_GET['filter'] ?? 'TODAY');

$today = date('Y-m-d');
$startDate = $today;

if ($filter === 'THIS_WEEK') {
    $startDate = date('Y-m-d', strtotime('-7 days'));
} elseif ($filter === 'THIS_MONTH') {
    $startDate = date('Y-m-01');
} elseif ($filter === 'THIS_YEAR') {
    $startDate = date('Y-01-01');
} elseif ($filter === 'ALL') {
    $startDate = '2000-01-01';
}

// 1. Sales & Invoices in Filter Period
$stmt = $pdo->prepare("SELECT COUNT(*) as count, COALESCE(SUM(grand_total), 0) as total FROM invoices WHERE date >= ? AND status = 'COMPLETED'");
$stmt->execute([$startDate]);
$salesRow = $stmt->fetch();

// 2. Quotations in Filter Period
$stmt = $pdo->prepare("SELECT COUNT(*) as count FROM quotations WHERE date >= ?");
$stmt->execute([$startDate]);
$quotationsCount = (int)$stmt->fetchColumn();

// 3. Total Active Customers & Products
$totalCustomers = (int)$pdo->query("SELECT COUNT(*) FROM customers WHERE status = 'ACTIVE'")->fetchColumn();
$totalProducts = (int)$pdo->query("SELECT COUNT(*) FROM products WHERE status = 'ACTIVE'")->fetchColumn();

// 4. Current Stock Valuation & Low Stock Count
$stockVal = (float)$pdo->query("SELECT COALESCE(SUM(current_stock * purchase_price), 0) FROM products")->fetchColumn();
$lowStockCount = (int)$pdo->query("SELECT COUNT(*) FROM products WHERE current_stock <= min_stock")->fetchColumn();

// 5. Damaged Items & Returned Items
$damagedItemsCount = (int)$pdo->query("SELECT COALESCE(SUM(quantity), 0) FROM damage_records")->fetchColumn();
$damagedVal = (float)$pdo->query("SELECT COALESCE(SUM(estimated_loss), 0) FROM damage_records")->fetchColumn();
$returnedItemsCount = (int)$pdo->query("SELECT COALESCE(SUM(total_returned_qty), 0) FROM sales_returns")->fetchColumn();

// 6. Outstanding Balances
$outstandingCustomerBalance = (float)$pdo->query("SELECT COALESCE(SUM(balance_amount), 0) FROM invoices WHERE status = 'COMPLETED' AND payment_status != 'PAID'")->fetchColumn();

// 7. Monthly Sales & Purchases
$firstOfMonth = date('Y-m-01');
$monthlySalesStmt = $pdo->prepare("SELECT COALESCE(SUM(grand_total), 0) FROM invoices WHERE date >= ? AND status = 'COMPLETED'");
$monthlySalesStmt->execute([$firstOfMonth]);
$monthlySalesVal = (float)$monthlySalesStmt->fetchColumn();

$monthlyPurStmt = $pdo->prepare("SELECT COALESCE(SUM(total_amount), 0) FROM purchase_orders WHERE date >= ? AND status = 'COMPLETED'");
$monthlyPurStmt->execute([$firstOfMonth]);
$monthlyPurchasesVal = (float)$monthlyPurStmt->fetchColumn();

// 8. Net Profit Calculation in Period
$cogsStmt = $pdo->prepare("
    SELECT COALESCE(SUM(ii.quantity * p.purchase_price), 0) as cogs 
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    JOIN products p ON ii.product_id = p.id
    WHERE i.date >= ? AND i.status = 'COMPLETED'
");
$cogsStmt->execute([$startDate]);
$periodCogs = (float)$cogsStmt->fetchColumn();

$expStmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE date >= ?");
$expStmt->execute([$startDate]);
$periodExpenses = (float)$expStmt->fetchColumn();

$netProfit = (float)$salesRow['total'] - $periodCogs - $periodExpenses;

// 9. Chart Data: Sales Last 7 Days
$salesByDay = [];
for ($i = 6; $i >= 0; $i--) {
    $d = date('Y-m-d', strtotime("-$i days"));
    $sStmt = $pdo->prepare("SELECT COALESCE(SUM(grand_total), 0) FROM invoices WHERE date = ? AND status = 'COMPLETED'");
    $sStmt->execute([$d]);
    $salesByDay[] = [
        'date' => date('d M', strtotime($d)),
        'amount' => (float)$sStmt->fetchColumn()
    ];
}

// 10. Top Selling Products
$topProducts = $pdo->query("
    SELECT p.name, SUM(ii.quantity) as total_qty, SUM(ii.total_amount) as total_revenue
    FROM invoice_items ii
    JOIN products p ON ii.product_id = p.id
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.status = 'COMPLETED'
    GROUP BY ii.product_id
    ORDER BY total_qty DESC
    LIMIT 5
")->fetchAll();

sendResponse(true, 'Dashboard summary loaded', [
    'cards' => [
        'today_sales' => (float)$salesRow['total'],
        'today_invoices' => (int)$salesRow['count'],
        'today_quotations' => $quotationsCount,
        'total_customers' => $totalCustomers,
        'total_products' => $totalProducts,
        'current_stock_value' => $stockVal,
        'low_stock_products' => $lowStockCount,
        'damaged_items_count' => $damagedItemsCount,
        'damaged_items_value' => $damagedVal,
        'returned_items_count' => $returnedItemsCount,
        'outstanding_customer_balance' => $outstandingCustomerBalance,
        'today_profit' => $netProfit,
        'monthly_sales' => $monthlySalesVal,
        'monthly_purchases' => $monthlyPurchasesVal
    ],
    'charts' => [
        'sales_by_day' => $salesByDay,
        'top_products' => $topProducts
    ]
]);
