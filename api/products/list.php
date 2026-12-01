<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();
$search = $_GET['search'] ?? '';
$categoryId = $_GET['category_id'] ?? '';
$status = $_GET['status'] ?? '';

$sql = "
    SELECT p.*, c.name as category_name, u.short_name as unit_name, v.name as variant_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN units u ON p.unit_id = u.id
    LEFT JOIN product_variants v ON p.variant_id = v.id
    WHERE 1=1
";

$params = [];

if (!empty($search)) {
    $sql .= " AND (p.name LIKE ? OR p.name_tamil LIKE ? OR p.product_code LIKE ? OR p.sku LIKE ?)";
    $term = "%$search%";
    $params[] = $term;
    $params[] = $term;
    $params[] = $term;
    $params[] = $term;
}

if (!empty($categoryId)) {
    $sql .= " AND p.category_id = ?";
    $params[] = $categoryId;
}

if (!empty($status)) {
    $sql .= " AND p.status = ?";
    $params[] = $status;
}

$sql .= " ORDER BY p.id DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$products = $stmt->fetchAll();

sendResponse(true, 'Products fetched successfully', ['products' => $products]);
