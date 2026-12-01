<?php
// Central Inventory Stock Transaction Ledger Engine for Dhanabakiya Pottery

function recordStockTransaction(
    $pdo, 
    $productId, 
    $locationId = 1, 
    $type = 'SALE', 
    $refType = null, 
    $refId = null, 
    $qtyIn = 0, 
    $qtyOut = 0, 
    $unitCost = 0.00, 
    $remarks = '', 
    $userId = 1
) {
    // 1. Fetch current product stock
    $stmt = $pdo->prepare("SELECT current_stock, damaged_stock FROM products WHERE id = ? FOR UPDATE");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        throw new Exception("Product ID {$productId} not found for stock transaction.");
    }

    $currentStock = (int)$product['current_stock'];
    $damagedStock = (int)$product['damaged_stock'];

    // 2. Compute new stock levels
    $newStock = $currentStock + $qtyIn - $qtyOut;
    $newDamagedStock = $damagedStock;

    if ($type === 'BROKEN' || $type === 'DAMAGE') {
        // Increases damaged stock counter
        $newDamagedStock += ($qtyOut > 0 ? $qtyOut : $qtyIn);
    }

    // 3. Update products table
    $upStmt = $pdo->prepare("UPDATE products SET current_stock = ?, damaged_stock = ?, updated_at = NOW() WHERE id = ?");
    $upStmt->execute([$newStock, $newDamagedStock, $productId]);

    // 4. Insert transaction ledger entry
    $totalVal = ($qtyIn > 0 ? $qtyIn : $qtyOut) * $unitCost;

    $txStmt = $pdo->prepare("
        INSERT INTO stock_transactions 
        (product_id, location_id, transaction_type, reference_type, reference_id, quantity_in, quantity_out, balance_after, unit_cost, total_value, remarks, created_by) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $txStmt->execute([
        $productId,
        $locationId ?? 1,
        $type,
        $refType,
        $refId,
        $qtyIn,
        $qtyOut,
        $newStock,
        $unitCost,
        $totalVal,
        $remarks,
        $userId
    ]);

    return $newStock;
}
