<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $httpCode, string $status, string $message): never
{
    http_response_code($httpCode);
    echo json_encode(
        ['status' => $status, 'message' => $message],
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );
    exit;
}

function postString(string $key): ?string
{
    $value = $_POST[$key] ?? '';

    return is_string($value) ? trim($value) : null;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, 'error', 'Only POST requests are accepted.');
}

$name = postString('user_name');
$email = postString('user_email');
$phone = postString('user_phone');
$message = postString('user_message');

if ($name === null || $email === null || $phone === null || $message === null) {
    respond(400, 'error', 'Invalid form data.');
}

if (
    $name === ''
    || strlen($name) > 120
    || filter_var($email, FILTER_VALIDATE_EMAIL) === false
    || strlen($email) > 254
    || strlen($phone) > 40
    || preg_match('/[\r\n]/', $phone) === 1
    || $message === ''
    || strlen($message) > 5000
) {
    respond(400, 'error', 'Please provide a valid name, email, and message.');
}

$recipient = 'anushajototh@gmail.com';
$subject = 'New portfolio contact form message';
$body = implode("\n", [
    'A new message was submitted through the portfolio contact form.',
    '',
    'Name: ' . $name,
    'Email: ' . $email,
    'Phone: ' . ($phone !== '' ? $phone : 'Not provided'),
    '',
    'Message:',
    $message,
]);
$headers = implode("\r\n", [
    'From: Anusha Portfolio <anushajototh@gmail.com>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . PHP_VERSION,
]);

if (!mail($recipient, $subject, $body, $headers)) {
    error_log('Portfolio contact form: PHP mail() failed to send a message.');
    respond(500, 'error', 'The message could not be sent right now.');
}

respond(200, 'success', 'Your message was sent successfully.');
