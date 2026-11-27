<?php
/**
 * Esther Body-Lawson — contact form backend.
 * Receives JSON from assets/js/site.js, emails info@ and ebl@estherbodylawson.com via PHP mail(),
 * and replies with JSON. Designed for Hostinger shared hosting (no Composer/SMTP dependency).
 */

header('Content-Type: application/json; charset=utf-8');

function respond($ok, $error = null) {
    http_response_code($ok ? 200 : 422);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed');
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(false, 'Invalid request body');
}

/** Strip CR/LF so a form field can never inject extra mail headers. */
function clean_header_value($value) {
    $value = (string) $value;
    $value = str_replace(["\r", "\n"], '', $value);
    return trim($value);
}

$name    = clean_header_value($data['name']    ?? '');
$email   = clean_header_value($data['email']   ?? '');
$org     = clean_header_value($data['organization'] ?? '');
$service = clean_header_value($data['service'] ?? '');
$details = trim((string) ($data['details'] ?? ''));
$website = trim((string) ($data['website'] ?? '')); // honeypot

// Honeypot: a real visitor never fills this hidden field. Silently pretend success for bots.
if ($website !== '') {
    respond(true);
}

$allowedServices = ['PR & Communications', 'Social Media Strategy', 'Branding & Website Design', 'NGO Consultation', 'Other'];

$errors = [];
if ($name === '') $errors[] = 'name';
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'email';
if (!in_array($service, $allowedServices, true)) $errors[] = 'service';
if (mb_strlen($details) < 10) $errors[] = 'details';

if ($errors) {
    respond(false, 'Missing or invalid fields: ' . implode(', ', $errors));
}

$to      = 'info@estherbodylawson.com';
$cc      = 'ebl@estherbodylawson.com';
$subject = 'New enquiry: ' . $service . ' — ' . $name;

$bodyLines = [
    'New enquiry from estherbodylawson.com',
    '',
    'Name: ' . $name,
    'Email: ' . $email,
    'Organization: ' . ($org !== '' ? $org : '(not provided)'),
    'Service of interest: ' . $service,
    '',
    'Details:',
    $details,
];
$body = implode("\n", $bodyLines);

// From must be a mailbox on this domain for best deliverability on Hostinger; the visitor's
// address goes in Reply-To so replying from your inbox goes straight back to them.
$fromAddress = 'no-reply@estherbodylawson.com';
$headers = [
    'From: Esther Body-Lawson Website <' . $fromAddress . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'Cc: ' . $cc,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    respond(false, 'The message could not be sent. Please email info@estherbodylawson.com directly.');
}

respond(true);
