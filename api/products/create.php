<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();

$productCode = trim($data['product_code'] ?? '');
$name = trim($data['name'] ?? '');
$nameTamil = trim($data['name_tamil'] ?? '');
$categoryId = $data['category_id'] ?? null;
$variantId = $data['variant_id'] ?? null;
$unitId = $data['unit_id'] ?? 1;
$purchasePrice = (float)($data['purchase_price'] ?? 0);
$sellingPrice = (float)($data['selling_price'] ?? 0);
$wholesalePrice = (float)($data['wholesale_price'] ?? $sellingPrice);
$minStock = (int)($data['min_stock'] ?? 5);
$openingStock = (int)($data['opening_stock'] ?? 0);
$description = trim($data['description'] ?? '');

if (empty($name)) {
    sendResponse(false, 'Product Name is required.', null, 400);
}

$pdo = getDB();

try {
    $pdo->exec("ALTER TABLE products DROP INDEX product_code");
} catch (Exception $e) {
    // Ignore if index already dropped or missing
}

if (empty($productCode)) {
    $count = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn() + 1;
    $productCode = 'POT-' . str_pad($count, 3, '0', STR_PAD_LEFT);
}

$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("
        INSERT INTO products 
        (product_code, sku, name, name_tamil, category_id, variant_id, unit_id, purchase_price, selling_price, wholesale_price, min_stock, opening_stock, current_stock, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $productCode,
        $data['sku'] ?? $productCode,
        $name,
        $nameTamil,
        $categoryId,
        $variantId,
        $unitId,
        $purchasePrice,
        $sellingPrice,
        $wholesalePrice,
        $minStock,
        $openingStock,
        $openingStock,
        $description
    ]);

    $productId = $pdo->lastInsertId();

    if ($openingStock > 0) {
        recordStockTransaction(
            $pdo,
            $productId,
            1,
            'OPENING_STOCK',
            'PRODUCT_INIT',
            $productId,
            $openingStock,
            0,
            $purchasePrice,
            'Initial Opening Stock',
            1
        );
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_PRODUCT', 'PRODUCTS', $productId, null, ['name' => $name, 'code' => $productCode]);

    sendResponse(true, 'Product created successfully', ['product_id' => $productId]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to create product: ' . $e->getMessage(), null, 500);
}
