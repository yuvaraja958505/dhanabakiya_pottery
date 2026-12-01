<?php
// Database Installer Script for Dhanabakiya Pottery ERP
header('Content-Type: application/json');

$host = '127.0.0.1';
$user = 'root';
$pass = '';
$dbname = 'dhanabakiya_pottery';

try {
    // 1. Connect without DB
    $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);

    // 2. Read SQL files
    $dbSql = file_get_contents(__DIR__ . '/../database/database.sql');
    $seedSql = file_get_contents(__DIR__ . '/../database/seed.sql');

    // 3. Execute database.sql
    $pdo->exec($dbSql);

    // 4. Connect to database
    $pdo->exec("USE `$dbname`");

    // 5. Execute seed.sql
    $pdo->exec($seedSql);

    echo json_encode([
        'success' => true,
        'message' => 'Dhanabakiya Pottery Database initialized successfully with sample catalog and admin user!'
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database Setup Failed: ' . $e->getMessage()
    ]);
}
