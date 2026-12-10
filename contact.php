<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

// ====== SETTINGS: apne hisaab se badlo ======
const TO_EMAIL   = 'john.smith@example.com';   // lead yahan aayegi
const FROM_EMAIL = 'no-reply@yourdomain.com';  // aapke domain ka email (spam se bachne ke liye)
// ============================================

function respond(bool $ok, string $msg, int $code = 200): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(false, 'Invalid request.', 405);

// Honeypot: bots hidden field bhar dete hain
if (!empty($_POST['website'])) respond(true, 'Thanks! We will contact you shortly.');

// Simple rate limit: ek session se 30 sec mein ek hi baar
session_start();
if (isset($_SESSION['last_submit']) && time() - $_SESSION['last_submit'] < 30) {
    respond(false, 'Please wait a few seconds before submitting again.', 429);
}

function one_line(string $v): string {
    return trim(preg_replace('/\s+/', ' ', strip_tags($v)));
}

$name    = one_line($_POST['name'] ?? '');
$email   = one_line($_POST['email'] ?? '');
$company = one_line($_POST['company'] ?? '');
$size    = one_line($_POST['team_size'] ?? '');
$message = trim(strip_tags($_POST['message'] ?? ''));

$allowedSizes = ['1-50', '51-200', '201-1000', '1000+'];

if ($name === '' || $company === '')                       respond(false, 'Name and company are required.', 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL))            respond(false, 'Please enter a valid email.', 422);
if (!in_array($size, $allowedSizes, true))                 $size = '';
if (mb_strlen($name) > 100 || mb_strlen($company) > 150 || mb_strlen($message) > 3000)
                                                           respond(false, 'Input is too long.', 422);

// ---- 1) File mein save (CSV) ----
$dir = __DIR__ . '/../data';
if (!is_dir($dir)) @mkdir($dir, 0755, true);
$safe = fn(string $s) => preg_match('/^[=+\-@]/', $s) ? "'" . $s : $s; // CSV injection se bachav
$saved = false;
$fh = @fopen($dir . '/leads.csv', 'ab');
if ($fh && flock($fh, LOCK_EX)) {
    if (filesize($dir . '/leads.csv') === 0) fputcsv($fh, ['Date', 'Name', 'Email', 'Company', 'Team size', 'Message', 'IP']);
    fputcsv($fh, [date('Y-m-d H:i:s'), $safe($name), $email, $safe($company), $size, $safe($message), $_SERVER['REMOTE_ADDR'] ?? '']);
    flock($fh, LOCK_UN);
    $saved = true;
}
if ($fh) fclose($fh);

// ---- 2) Email bhejo ----
$body = "New demo request\n\nName: $name\nEmail: $email\nCompany: $company\nTeam size: $size\n\nMessage:\n$message\n";
$headers = [
    'From: DJ HRMS <' . FROM_EMAIL . '>',
    'Reply-To: ' . $email,           // $email already validated, no newlines possible
    'Content-Type: text/plain; charset=UTF-8',
];
$mailed = @mail(TO_EMAIL, 'New demo request from ' . $name, $body, implode("\r\n", $headers));

if ($saved || $mailed) {
    $_SESSION['last_submit'] = time();
    respond(true, 'Thanks! We will contact you shortly.');
}
respond(false, 'Could not send right now. Please try again later.', 500);
