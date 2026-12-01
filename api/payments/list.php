<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$pdo = getDB();

$sql = "
    SELECT 
        p.*,
        CASE 
            WHEN p.party_type = 'CUSTOMER' THEN c.name
            WHEN p.party_type = 'SUPPLIER' THEN s.name
            ELSE 'General'
        END AS party_name,
        c.mobile AS customer_mobile,
        s.mobile AS supplier_mobile
    FROM payments p
    LEFT JOIN customers c ON p.party_type = 'CUSTOMER' AND p.party_id = c.id
    LEFT JOIN suppliers s ON p.party_type = 'SUPPLIER' AND p.party_id = s.id
    ORDER BY p.id DESC
";

$stmt = $pdo->query($sql);
$payments = $stmt->fetchAll();

sendResponse(true, 'Payments ledger fetched successfully', ['payments' => $payments]);
