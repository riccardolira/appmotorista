<?php
// Database configuration for Hostinger (SQLite by default, or MySQL)
// Set headers for CORS and JSON response
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE, PUT");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$db_file = __DIR__ . '/control_driver.db';

try {
    // Uses SQLite PDO by default (Works on 100% of Hostinger shared plans)
    $pdo = new PDO("sqlite:" . $db_file);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // Create Tables if not exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS daily_entries (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            app_earnings TEXT NOT NULL,
            total_km REAL DEFAULT 0,
            start_time TEXT,
            end_time TEXT,
            pause_minutes INTEGER DEFAULT 0,
            net_hours REAL DEFAULT 0,
            fuel_type TEXT,
            fuel_price REAL DEFAULT 0,
            fuel_total REAL DEFAULT 0,
            car_avg_kml REAL DEFAULT 0,
            expenses TEXT,
            totals TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        );
    ");

    // Insert Default Admin account if empty (Username: admin, Password: admin123)
    $stmt = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
    if ($stmt->fetchColumn() == 0) {
        $adminPass = password_hash('admin123', PASSWORD_DEFAULT);
        $stmtInsert = $pdo->prepare("INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, 'admin')");
        $stmtInsert->execute(['admin', $adminPass, 'Ricardo Lira (Admin)']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Falha na conexão com banco de dados: " . $e->getMessage()]);
    exit();
}
