<?php
require_once __DIR__ . '/db.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$inputData = json_decode(file_get_contents('php://input'), true);

switch ($action) {

    // 1. LOGIN (Busca insensível a maiúsculas/minúsculas e sem espaços extras)
    case 'login':
        $username = trim($inputData['username'] ?? '');
        $password = trim($inputData['password'] ?? '');

        if (empty($username) || empty($password)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Informe usuário e senha."]);
            exit();
        }

        $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(TRIM(username)) = LOWER(TRIM(?))");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user) {
            $dbPass = $user['password'];
            $passValid = password_verify($password, $dbPass) || ($password === $dbPass) || (password_verify(trim($password), $dbPass));

            if ($passValid) {
                unset($user['password']); // Remove a hash do retorno por segurança
                echo json_encode([
                    "success" => true,
                    "user" => $user,
                    "token" => base64_encode(json_encode($user))
                ]);
                exit();
            }
        }

        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Usuário ou senha incorretos."]);
        break;

    // 2. ADMIN - LISTAR USUÁRIOS
    case 'get_users':
        $stmt = $pdo->query("SELECT id, username, name, role, created_at FROM users ORDER BY id DESC");
        $users = $stmt->fetchAll();
        echo json_encode(["success" => true, "users" => $users]);
        break;

    // 3. ADMIN - CRIAR USUÁRIO
    case 'create_user':
        $username = strtolower(trim($inputData['username'] ?? ''));
        $password = trim($inputData['password'] ?? '');
        $name = trim($inputData['name'] ?? '');
        $role = trim($inputData['role'] ?? 'user');

        if (empty($username) || empty($password) || empty($name)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Preencha todos os campos obrigatórios."]);
            exit();
        }

        try {
            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)");
            $stmt->execute([$username, $hashed, $name, $role]);
            echo json_encode(["success" => true, "message" => "Usuário \"$username\" cadastrado com sucesso!"]);
        } catch (PDOException $e) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "O nome de usuário \"$username\" já existe."]);
        }
        break;

    // 4. ADMIN - REDEFINIR SENHA DE UM MOTORISTA
    case 'reset_password':
        $userId = intval($inputData['userId'] ?? 0);
        $newPassword = trim($inputData['newPassword'] ?? '');

        if ($userId <= 0 || empty($newPassword)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Preencha a nova senha."]);
            exit();
        }

        $hashed = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $stmt->execute([$hashed, $userId]);
        echo json_encode(["success" => true, "message" => "Senha alterada com sucesso!"]);
        break;

    // 5. ADMIN - DELETAR USUÁRIO
    case 'delete_user':
        $userId = intval($inputData['userId'] ?? 0);
        if ($userId > 0) {
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ? AND role != 'admin'");
            $stmt->execute([$userId]);
            echo json_encode(["success" => true, "message" => "Usuário removido."]);
        } else {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "ID inválido."]);
        }
        break;

    // 6. BUSCAR JORNADAS DO USUÁRIO
    case 'get_entries':
        $userId = intval($_GET['userId'] ?? 0);
        if ($userId > 0) {
            $stmt = $pdo->prepare("SELECT * FROM daily_entries WHERE user_id = ? ORDER BY date DESC");
            $stmt->execute([$userId]);
            $entries = $stmt->fetchAll();

            foreach ($entries as &$entry) {
                $entry['appEarnings'] = json_decode($entry['app_earnings'], true);
                $entry['expenses'] = json_decode($entry['expenses'], true);
                $entry['totals'] = json_decode($entry['totals'], true);
                $entry['totalKm'] = floatval($entry['total_km']);
                $entry['startTime'] = $entry['start_time'];
                $entry['endTime'] = $entry['end_time'];
                $entry['pauseMinutes'] = intval($entry['pause_minutes']);
                $entry['netHours'] = floatval($entry['net_hours']);
                $entry['fuelType'] = $entry['fuel_type'];
                $entry['fuelPrice'] = floatval($entry['fuel_price']);
                $entry['fuelTotal'] = floatval($entry['fuel_total']);
                $entry['carAvgKml'] = floatval($entry['car_avg_kml']);
            }

            echo json_encode(["success" => true, "entries" => $entries]);
        } else {
            echo json_encode(["success" => true, "entries" => []]);
        }
        break;

    // 7. SALVAR JORNADA
    case 'save_entry':
        $userId = intval($inputData['userId'] ?? 0);
        $entryId = $inputData['id'] ?? ('entry_' . time());
        $date = $inputData['date'] ?? date('Y-m-d');
        $appEarnings = json_encode($inputData['appEarnings'] ?? []);
        $totalKm = floatval($inputData['totalKm'] ?? 0);
        $startTime = $inputData['startTime'] ?? '';
        $endTime = $inputData['endTime'] ?? '';
        $pauseMinutes = intval($inputData['pauseMinutes'] ?? 0);
        $netHours = floatval($inputData['netHours'] ?? 0);
        $fuelType = $inputData['fuelType'] ?? 'gasolina';
        $fuelPrice = floatval($inputData['fuelPrice'] ?? 0);
        $fuelTotal = floatval($inputData['fuelTotal'] ?? 0);
        $carAvgKml = floatval($inputData['carAvgKml'] ?? 0);
        $expenses = json_encode($inputData['expenses'] ?? []);
        $totals = json_encode($inputData['totals'] ?? []);

        if ($userId <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Usuário não autenticado."]);
            exit();
        }

        $stmt = $pdo->prepare("REPLACE INTO daily_entries 
            (id, user_id, date, app_earnings, total_km, start_time, end_time, pause_minutes, net_hours, fuel_type, fuel_price, fuel_total, car_avg_kml, expenses, totals) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        
        $stmt->execute([
            $entryId, $userId, $date, $appEarnings, $totalKm, $startTime, $endTime, $pauseMinutes, 
            $netHours, $fuelType, $fuelPrice, $fuelTotal, $carAvgKml, $expenses, $totals
        ]);

        echo json_encode(["success" => true, "message" => "Jornada salva com sucesso!"]);
        break;

    // 8. DELETAR JORNADA
    case 'delete_entry':
        $entryId = $inputData['id'] ?? '';
        $userId = intval($inputData['userId'] ?? 0);

        if (!empty($entryId) && $userId > 0) {
            $stmt = $pdo->prepare("DELETE FROM daily_entries WHERE id = ? AND user_id = ?");
            $stmt->execute([$entryId, $userId]);
            echo json_encode(["success" => true, "message" => "Jornada removida do banco."]);
        } else {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "ID ou usuário inválido."]);
        }
        break;

    default:
        echo json_encode(["status" => "API ControlDriver Ativa", "autor" => "Ricardo Lira"]);
        break;
}
