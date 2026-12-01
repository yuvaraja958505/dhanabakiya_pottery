<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$data = getJsonInput();
$productId = (int)($data['product_id'] ?? 0);
$quantity = (int)($data['quantity'] ?? 0);

if (!$productId || $quantity <= 0) {
    sendResponse(false, 'Product and valid quantity are required.', null, 400);
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $pStmt = $pdo->prepare("SELECT name, current_stock, purchase_price FROM products WHERE id = ? FOR UPDATE");
    $pStmt->execute([$productId]);
    $product = $pStmt->fetch();

    if (!$product) {
        throw new Exception("Product ID {$productId} not found.");
    }

    if ($product['current_stock'] < $quantity) {
        throw new Exception("Cannot record damage exceeding current saleable stock ({$product['current_stock']}).");
    }

    $dmgNumber = getNextSequence($pdo, 'DAMAGE', 'damage_prefix');
    $date = date('Y-m-d');
    $unitCost = (float)$product['purchase_price'];
    $estimatedLoss = $quantity * $unitCost;

    $stmt = $pdo->prepare("
        INSERT INTO damage_records 
        (damage_number, date, product_id, quantity, estimated_loss, reason, condition_note, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $dmgNumber,
        $date,
        $productId,
        $quantity,
        $estimatedLoss,
        trim($data['reason'] ?? 'Broken in warehouse / kiln handling'),
        trim($data['condition_note'] ?? ''),
        1
    ]);

    $damageId = $pdo->lastInsertId();

    // Record BROKEN Stock Transaction -> Subtracts from current_stock and adds to damaged_stock
    recordStockTransaction(
        $pdo,
        $productId,
        1,
        'DAMAGE',
        'DAMAGE_RECORD',
        $damageId,
        0,
        $quantity,
        $unitCost,
        "Direct Store Damage Entry #{$dmgNumber}",
        1
    );

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_DAMAGE', 'DAMAGE', $damageId, null, ['damage_number' => $dmgNumber, 'quantity' => $quantity]);

    sendResponse(true, "Damage record #{$dmgNumber} created. Stock moved to Damaged Stock.", ['damage_id' => $damageId]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Failed to record damage: ' . $e->getMessage(), null, 500);
}
