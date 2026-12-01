<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$tables = ['users', 'categories', 'product_variants', 'units', 'locations', 'products', 'customers', 'suppliers', 'stock_transactions', 'quotations', 'quotation_items', 'invoices', 'invoice_items', 'sales_returns', 'sales_return_items', 'damage_records', 'purchase_orders', 'purchase_items', 'expenses', 'expense_categories', 'payments', 'credit_notes', 'stock_transfers', 'stock_transfer_items', 'audit_logs', 'settings', 'invoice_sequences', 'notifications'];

$backupSql = "-- Dhanabakiya Pottery ERP Database Backup\n";
$backupSql .= "-- Backup Generated: " . date('Y-m-d H:i:s') . "\n\n";
$backupSql .= "USE `dhanabakiya_pottery`;\nSET FOREIGN_KEY_CHECKS=0;\n\n";

foreach ($tables as $table) {
    $rows = $pdo->query("SELECT * FROM `$table`")->fetchAll(PDO::FETCH_ASSOC);
    if (!empty($rows)) {
        $backupSql .= "-- Dumping data for `$table` --\n";
        foreach ($rows as $row) {
            $cols = array_keys($row);
            $vals = array_map(function($v) use ($pdo) {
                return $v === null ? 'NULL' : $pdo->quote($v);
            }, array_values($row));
            $backupSql .= "INSERT INTO `$table` (`" . implode("`, `", $cols) . "`) VALUES (" . implode(", ", $vals) . ");\n";
        }
        $backupSql .= "\n";
    }
}

$backupSql .= "SET FOREIGN_KEY_CHECKS=1;\n";

header('Content-Type: application/sql');
header('Content-Disposition: attachment; filename="dhanabakiya_pottery_backup_' . date('Y-m-d_H-i') . '.sql"');
echo $backupSql;
exit;
