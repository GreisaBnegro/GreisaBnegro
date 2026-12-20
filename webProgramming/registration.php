<?php

require_once 'includes/auth.php';
require_once 'includes/db.php';

$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    verifyCsrf();

    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    // Letters, numbers and selected special characters.
    $validUsername = preg_match(
        '/\A(?=.*[a-zA-Z])(?=.*[0-9!@#$%])[a-zA-Z0-9!@#$%]{3,30}\z/',
        $username
    );

    if (
        !$validUsername ||
        !is_string($password) ||
        strlen($password) < 12 ||
        strlen($password) > 72
    ) {
        $message = 'Invalid username or password.';

    } else {

        $hash = password_hash($password, PASSWORD_DEFAULT);

        try {

            $stmt = $pdo->prepare(
                'INSERT INTO users (username, password)
                 VALUES (?, ?)'
            );

            $stmt->execute([$username, $hash]);

            session_regenerate_id(true);

            $_SESSION['user_id'] = (int)$pdo->lastInsertId();

            $_SESSION['csrf'] = bin2hex(random_bytes(32));

            header('Location: dashboard.php');
            exit;

        } catch (PDOException $e) {

            if ($e->getCode() === '23000') {
                $message = 'Username already exists.';
            } else {
                error_log($e->getMessage());
                $message = 'Registration failed.';
            }
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Register</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>

<div class="container">

    <h1>Create Account</h1>

    <form method="POST">

        <input type="hidden" name="csrf_token"
               value="<?= escapeOutput(csrfToken()) ?>">

        <input
            type="text"
            name="username"
            placeholder="Username"
            minlength="3"
            maxlength="30"
            required
        >

        <input
            type="password"
            name="password"
            placeholder="Password (12+ characters)"
            minlength="12"
            maxlength="72"
            required
        >

        <button type="submit">Register</button>

    </form>

    <p><?= escapeOutput($message) ?></p>

    <a href="login.php">Already have an account? Login</a>

</div>

</body>
</html>
