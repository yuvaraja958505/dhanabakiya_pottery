<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();

// 1. Fetch system notifications
$notifications = $pdo->query("SELECT * FROM notifications ORDER BY id DESC LIMIT 50")->fetchAll();

// 2. Generate live stock alerts dynamically
$lowStockProds = $pdo->query("SELECT id, name, current_stock, min_stock FROM products WHERE current_stock <= min_stock AND current_stock > 0")->fetchAll();
$outOfStockProds = $pdo->query("SELECT id, name, current_stock FROM products WHERE current_stock <= 0")->fetchAll();
$pendingInvoices = $pdo->query("SELECT id, invoice_number, customer_name, balance_amount FROM invoices WHERE balance_amount > 0 AND status = 'COMPLETED' LIMIT 10")->fetchAll();

$alerts = [];
foreach ($outOfStockProds as $p) {
    $alerts[] = [
        'type' => 'OUT_OF_STOCK',
        'title' => 'Out of Stock Alert',
        'message' => "'{$p['name']}' is out of stock! (0 remaining)",
        'link' => '/admin/stock'
    ];
}

foreach ($lowStockProds as $p) {
    $alerts[] = [
        'type' => 'LOW_STOCK',
        'title' => 'Low Stock Warning',
        'message' => "'{$p['name']}' is low on stock! ({$p['current_stock']} left, Min: {$p['min_stock']})",
        'link' => '/admin/stock'
    ];
}

foreach ($pendingInvoices as $inv) {
    $alerts[] = [
        'type' => 'PENDING_PAYMENT',
        'title' => 'Outstanding Customer Payment',
        'message' => "Invoice #{$inv['invoice_number']} ({$inv['customer_name']}) has ₹{$inv['balance_amount']} unpaid balance.",
        'link' => '/admin/invoices'
    ];
}

sendResponse(true, 'Notifications fetched', [
    'notifications' => array_merge($alerts, $notifications)
]);
