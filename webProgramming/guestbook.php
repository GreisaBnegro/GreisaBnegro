
<?php

header('Content-Type: application/json; charset=utf-8');

$dbPath = dirname(__DIR__) . '/data/guestbook.sqlite';

try {
    $db = new PDO('sqlite:' . $dbPath);

    $db->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    $db->exec("
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ");

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {

        $stmt = $db->query("
            SELECT id, name, message, created_at
            FROM messages
            ORDER BY id DESC
            LIMIT 50
        ");

        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {

        $data = json_decode(
            file_get_contents('php://input'),
            true
        );

        $name = trim($data['name'] ?? '');
        $message = trim($data['message'] ?? '');

        if ($name === '' || $message === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Fill in all fields']);
            exit;
        }

        if (
            mb_strlen($name) > 40 ||
            mb_strlen($message) > 1000
        ) {
            http_response_code(400);
            echo json_encode(['error' => 'Text too long']);
            exit;
        }

        $stmt = $db->prepare("
            INSERT INTO messages (name, message)
            VALUES (:name, :message)
        ");

        $stmt->execute([
            ':name' => $name,
            ':message' => $message
        ]);

        echo json_encode(['success' => true]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);

} catch (Throwable $e) {

    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode(['error' => 'Server error']);
}
