<?php
// Configurações do Banco de Dados MySQL na Hostinger
// Se preenchidos, o sistema conecta no MySQL da Hostinger. Se deixado vazio, usa SQLite automático.

define('DB_HOST', 'localhost');
define('DB_NAME', ''); // Digite o Nome do Banco MySQL criado na Hostinger (ex: u123456789_controldriver)
define('DB_USER', ''); // Digite o Usuário do Banco MySQL (ex: u123456789_user)
define('DB_PASS', ''); // Digite a Senha do Banco MySQL da Hostinger

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE, PUT");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    if (!empty(DB_NAME) && !empty(DB_USER)) {
        // Conexão MySQL Nativa da Hostinger
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $pdo = new PDO($dsn, DB_USER, DB_PASS);
        $autoIncKeyword = "AUTO_INCREMENT";
    } else {
        // Fallback para SQLite em arquivo
        $db_file = __DIR__ . '/control_driver.db';
        $pdo = new PDO("sqlite:" . $db_file);
        $autoIncKeyword = "AUTOINCREMENT";
    }

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // Tabela de Usuários
    if (!empty(DB_NAME) && !empty(DB_USER)) {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                name VARCHAR(150) NOT NULL,
                role VARCHAR(20) DEFAULT 'user',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

            CREATE TABLE IF NOT EXISTS daily_entries (
                id VARCHAR(100) PRIMARY KEY,
                user_id INT NOT NULL,
                date VARCHAR(20) NOT NULL,
                app_earnings TEXT NOT NULL,
                total_km DECIMAL(10,2) DEFAULT 0,
                start_time VARCHAR(20),
                end_time VARCHAR(20),
                pause_minutes INT DEFAULT 0,
                net_hours DECIMAL(10,2) DEFAULT 0,
                fuel_type VARCHAR(50),
                fuel_price DECIMAL(10,2) DEFAULT 0,
                fuel_total DECIMAL(10,2) DEFAULT 0,
                car_avg_kml DECIMAL(10,2) DEFAULT 0,
                expenses TEXT,
                totals TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");
    } else {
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
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        ");
    }

    // Criar conta do Admin Ricardo Lira se estiver vazio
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
