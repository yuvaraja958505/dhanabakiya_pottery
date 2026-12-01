<?php
// Audit Logger & Sequence Generator Helpers

function logAudit($pdo, $userId = 1, $username = 'Admin', $action = 'CREATE', $module = 'GENERAL', $recordId = null, $oldValues = null, $newValues = null) {
    try {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        $stmt = $pdo->prepare("
            INSERT INTO audit_logs (user_id, username, action, module, record_id, old_values, new_values, ip_address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $userId,
            $username,
            $action,
            $module,
            (string)$recordId,
            $oldValues ? json_encode($oldValues) : null,
            $newValues ? json_encode($newValues) : null,
            $ip
        ]);
    } catch (Exception $e) {
        // Audit log failure should not break primary operation
    }
}

function getNextSequence($pdo, $seqType = 'INVOICE', $prefixKey = 'invoice_prefix') {
    $currentYear = (int)date('Y');
    
    // Fetch prefix setting
    $pStmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $pStmt->execute([$prefixKey]);
    $prefix = $pStmt->fetchColumn() ?: ($seqType . '-' . $currentYear . '-');

    // Lock sequence row
    $stmt = $pdo->prepare("SELECT last_number FROM invoice_sequences WHERE seq_type = ? FOR UPDATE");
    $stmt->execute([$seqType]);
    $row = $stmt->fetch();

    if (!$row) {
        $lastNum = 1;
        $ins = $pdo->prepare("INSERT INTO invoice_sequences (seq_type, current_year, last_number) VALUES (?, ?, ?)");
        $ins->execute([$seqType, $currentYear, $lastNum]);
    } else {
        $lastNum = (int)$row['last_number'] + 1;
        $up = $pdo->prepare("UPDATE invoice_sequences SET last_number = ?, current_year = ? WHERE seq_type = ?");
        $up->execute([$lastNum, $currentYear, $seqType]);
    }

    return $prefix . str_pad($lastNum, 6, '0', STR_PAD_LEFT);
}
