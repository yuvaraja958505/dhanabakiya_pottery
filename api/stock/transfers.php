<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/stock.php';
require_once __DIR__ . '/../helpers/audit.php';

$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "
        SELECT st.*, l1.name as from_location, l2.name as to_location
        FROM stock_transfers st
        LEFT JOIN locations l1 ON st.from_location_id = l1.id
        LEFT JOIN locations l2 ON st.to_location_id = l2.id
        ORDER BY st.id DESC
    ";
    $transfers = $pdo->query($sql)->fetchAll();
    sendResponse(true, 'Stock transfers fetched', ['transfers' => $transfers]);
}

$data = getJsonInput();
$fromLoc = (int)($data['from_location_id'] ?? 1);
$toLoc = (int)($data['to_location_id'] ?? 2);
$items = $data['items'] ?? [];

if ($fromLoc === $toLoc || empty($items)) {
    sendResponse(false, 'From and To locations must be different, and items cannot be empty.', null, 400);
}

$pdo->beginTransaction();

try {
    $trNumber = 'TRF-' . date('Y') . '-' . str_pad($pdo->query("SELECT COUNT(*) FROM stock_transfers")->fetchColumn() + 1, 5, '0', STR_PAD_LEFT);
    $trDate = date('Y-m-d');

    $stmt = $pdo->prepare("
        INSERT INTO stock_transfers 
        (transfer_number, from_location_id, to_location_id, transfer_date, status, remarks, created_by)
        VALUES (?, ?, ?, ?, 'COMPLETED', ?, ?)
    ");
    $stmt->execute([$trNumber, $fromLoc, $toLoc, $trDate, trim($data['remarks'] ?? ''), 1]);
    $transferId = $pdo->lastInsertId();

    $iStmt = $pdo->prepare("INSERT INTO stock_transfer_items (transfer_id, product_id, quantity) VALUES (?, ?, ?)");

    foreach ($items as $item) {
        $pId = (int)$item['product_id'];
        $qty = (int)$item['quantity'];

        $iStmt->execute([$transferId, $pId, $qty]);

        $pStmt = $pdo->prepare("SELECT purchase_price FROM products WHERE id = ?");
        $pStmt->execute([$pId]);
        $costPrice = (float)$pStmt->fetchColumn();

        // TRANSFER_OUT from source location
        recordStockTransaction($pdo, $pId, $fromLoc, 'TRANSFER_OUT', 'STOCK_TRANSFER', $transferId, 0, $qty, $costPrice, "Stock Transfer Out to Location #{$toLoc}", 1);
        
        // TRANSFER_IN to target location
        recordStockTransaction($pdo, $pId, $toLoc, 'TRANSFER_IN', 'STOCK_TRANSFER', $transferId, $qty, 0, $costPrice, "Stock Transfer In from Location #{$fromLoc}", 1);
    }

    $pdo->commit();
    logAudit($pdo, 1, 'Admin', 'CREATE_TRANSFER', 'STOCK_TRANSFER', $transferId, null, ['transfer_number' => $trNumber]);

    sendResponse(true, "Stock Transfer #{$trNumber} completed successfully.", ['transfer_id' => $transferId]);
} catch (Exception $e) {
    $pdo->rollBack();
    sendResponse(false, 'Stock transfer failed: ' . $e->getMessage(), null, 500);
}
