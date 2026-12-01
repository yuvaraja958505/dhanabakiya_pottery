<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/audit.php';

$pdo = getDB();

// Ensure setting_value can store base64 strings or URLs safely
try {
    $pdo->exec("ALTER TABLE settings MODIFY setting_value LONGTEXT NULL");
} catch (Exception $e) {
    // Column might already be altered or permission restricted
}

$logoUrl = null;

// Case 1: Standard File Upload via FormData
if (isset($_FILES['logo']) && $_FILES['logo']['error'] === UPLOAD_ERR_OK) {
    $file = $_FILES['logo'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowed = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'];
    
    if (!in_array($ext, $allowed)) {
        sendResponse(false, 'Invalid file type. Allowed: PNG, JPG, JPEG, WEBP, SVG, GIF', null, 400);
    }
    
    $uploadDir = __DIR__ . '/../../public/uploads/branding/';
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }
    
    $fileName = 'logo_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
    $targetPath = $uploadDir . $fileName;
    
    if (move_uploaded_path($file['tmp_name'], $targetPath)) {
        $logoUrl = '/uploads/branding/' . $fileName;
    } else {
        // Fallback to base64 if move fails
        $logoData = file_get_contents($file['tmp_name']);
        $logoUrl = 'data:image/' . $ext . ';base64,' . base64_encode($logoData);
    }
} else {
    // Case 2: JSON Body with base64 or URL
    $input = getJsonInput();
    if (!empty($input['company_logo'])) {
        $logoUrl = $input['company_logo'];
    }
}

if (!$logoUrl && isset($_POST['action']) && $_POST['action'] === 'remove') {
    $stmt = $pdo->prepare("DELETE FROM settings WHERE setting_key = 'company_logo'");
    $stmt->execute();
    logAudit($pdo, 1, 'Admin', 'REMOVE_LOGO', 'SETTINGS', null, null, ['company_logo' => 'removed']);
    sendResponse(true, 'Logo removed successfully.', ['company_logo' => '']);
}

if (!$logoUrl) {
    sendResponse(false, 'No logo file or image data provided.', null, 400);
}

// Update DB setting
$stmt = $pdo->prepare("
    INSERT INTO settings (setting_key, setting_value, setting_group, description) 
    VALUES ('company_logo', ?, 'GENERAL', 'Company Logo Image') 
    ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
");
$stmt->execute([$logoUrl]);

logAudit($pdo, 1, 'Admin', 'UPLOAD_LOGO', 'SETTINGS', null, null, ['company_logo' => $logoUrl]);

sendResponse(true, 'Logo uploaded and updated in database successfully!', [
    'company_logo' => $logoUrl
]);
