<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$sql = "
    SELECT e.*, ec.name as category_name
    FROM expenses e
    JOIN expense_categories ec ON e.category_id = ec.id
    ORDER BY e.id DESC
";
$expenses = $pdo->query($sql)->fetchAll();
$categories = $pdo->query("SELECT * FROM expense_categories ORDER BY name ASC")->fetchAll();

sendResponse(true, 'Expenses fetched', [
    'expenses' => $expenses,
    'categories' => $categories
]);
