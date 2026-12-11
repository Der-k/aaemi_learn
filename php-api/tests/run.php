<?php
/**
 * Integration tests for the forms API. Run via tests/run-tests.sh, which starts
 * the API and a fake Turnstile server and resets the test database first.
 */
declare(strict_types=1);

$api = getenv('API_URL') ?: 'http://127.0.0.1:8090';
$logDir = getenv('TEST_LOG_DIR') ?: sys_get_temp_dir() . '/aaemi-api-test-logs';
$origin = 'http://localhost:4173';
$pdo = new PDO('mysql:host=127.0.0.1;dbname=' . (getenv('TEST_DB_NAME') ?: 'aaemi_test') . ';charset=utf8mb4', 'aaemi', 'testpass', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$passed = 0;
$failed = 0;

function check(string $name, bool $ok, string $detail = ''): void
{
    global $passed, $failed;
    if ($ok) {
        $passed++;
        echo "  ✓ {$name}\n";
    } else {
        $failed++;
        echo "  ✗ {$name}" . ($detail !== '' ? " — {$detail}" : '') . "\n";
    }
}

/** @return array{status:int, body:array|null, headers:array<string,string>} */
function http(string $method, string $path, ?array $json = null, array $headers = [], ?string $raw = null): array
{
    global $api;
    $ch = curl_init($api . $path);
    $h = [];
    foreach ($headers as $k => $v) {
        $h[] = "{$k}: {$v}";
    }
    if ($json !== null || $raw !== null) {
        if (!isset($headers['Content-Type'])) {
            $h[] = 'Content-Type: application/json';
        }
        curl_setopt($ch, CURLOPT_POSTFIELDS, $raw ?? json_encode($json));
    }
    $respHeaders = [];
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $h,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HEADERFUNCTION => static function ($ch, string $line) use (&$respHeaders): int {
            if (str_contains($line, ':')) {
                [$k, $v] = explode(':', $line, 2);
                $respHeaders[strtolower(trim($k))] = trim($v);
            }
            return strlen($line);
        },
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return ['status' => $status, 'body' => json_decode((string) $body, true), 'headers' => $respHeaders];
}

function lastMail(): ?array
{
    global $logDir;
    $file = $logDir . '/mail.log';
    if (!is_file($file)) {
        return null;
    }
    $lines = array_filter(explode("\n", (string) file_get_contents($file)));
    return $lines ? json_decode((string) end($lines), true) : null;
}

$o = ['Origin' => $origin];
$validContact = [
    'firstName' => 'Test',
    'lastName' => 'User',
    'company' => 'Example Co',
    'email' => 'Test.User@Example.com',
    'phone' => '+61 8 5550 0123',
    'enquiry' => "Line one\nLine two",
    'turnstileToken' => 'pass-contact',
];

echo "Health and routing\n";
$r = http('GET', '/v1/health');
check('GET /v1/health returns 200', $r['status'] === 200 && ($r['body']['ok'] ?? false) === true);
check('JSON responses are no-store', ($r['headers']['cache-control'] ?? '') === 'no-store');
$r = http('GET', '/v1/nope');
check('unknown path returns 404', $r['status'] === 404 && $r['body']['error']['code'] === 'not_found');
$r = http('GET', '/v1/contact');
check('wrong method returns 405 with Allow', $r['status'] === 405 && ($r['headers']['allow'] ?? '') === 'POST');

echo "CORS\n";
$r = http('OPTIONS', '/v1/contact', null, $o + ['Access-Control-Request-Method' => 'POST']);
check('preflight from allowed origin returns 204', $r['status'] === 204);
check('allowed origin is echoed', ($r['headers']['access-control-allow-origin'] ?? '') === $origin);
$r = http('OPTIONS', '/v1/contact', null, ['Origin' => 'https://evil.example']);
check('preflight from other origin returns 403', $r['status'] === 403);
$r = http('POST', '/v1/contact', $validContact, ['Origin' => 'https://evil.example']);
check('POST from other origin returns 403', $r['status'] === 403 && $r['body']['error']['code'] === 'origin_not_allowed');
$r = http('POST', '/v1/contact', $validContact);
check('POST without Origin returns 403', $r['status'] === 403);

echo "Request format\n";
$r = http('POST', '/v1/contact', null, $o + ['Content-Type' => 'text/plain'], 'hello');
check('non-JSON body returns 415', $r['status'] === 415);
$r = http('POST', '/v1/contact', null, $o, '{bad json');
check('malformed JSON returns 400', $r['status'] === 400 && $r['body']['error']['code'] === 'invalid_json');
$r = http('POST', '/v1/contact', null, $o, json_encode(['x' => str_repeat('a', 70000)]));
check('oversized body returns 413', $r['status'] === 413);

echo "Contact form\n";
$r = http('POST', '/v1/contact', ['email' => 'nope', 'phone' => 'abc', 'turnstileToken' => 'pass-contact'], $o);
$fields = $r['body']['error']['fields'] ?? [];
check('invalid submission returns 422', $r['status'] === 422);
check('field errors for all required fields', isset($fields['firstName'], $fields['lastName'], $fields['email'], $fields['phone'], $fields['enquiry']), json_encode($fields));
check('company is optional', !isset($fields['company']));

$r = http('POST', '/v1/contact', ['turnstileToken' => 'fail'] + $validContact, $o);
check('failed Turnstile returns 403', $r['status'] === 403 && $r['body']['error']['code'] === 'turnstile_failed');
$r = http('POST', '/v1/contact', ['turnstileToken' => 'pass-newsletter'] + $validContact, $o);
check('Turnstile token for another form is rejected', $r['status'] === 403);
$noToken = $validContact;
unset($noToken['turnstileToken']);
$r = http('POST', '/v1/contact', $noToken, $o);
check('missing Turnstile token returns 400', $r['status'] === 400 && $r['body']['error']['code'] === 'turnstile_required');

$pdo->exec('DELETE FROM rate_limit_hits');
$before = (int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn();
$r = http('POST', '/v1/contact', ['website' => 'http://spam'] + $validContact, $o);
check('honeypot returns 200', $r['status'] === 200);
check('honeypot stores nothing', (int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn() === $before);

$r = http('POST', '/v1/contact', $validContact, $o);
check('valid enquiry returns 200', $r['status'] === 200 && ($r['body']['ok'] ?? false) === true, json_encode($r['body']));
$row = $pdo->query('SELECT * FROM enquiries ORDER BY id DESC LIMIT 1')->fetch();
check('enquiry stored with lower-cased email', $row && $row['email'] === 'test.user@example.com');
check('multi-line enquiry kept', $row && $row['message'] === "Line one\nLine two");
check('raw IP not stored (hashed)', $row && strlen($row['ip_hash']) === 64 && !str_contains($row['ip_hash'], '127.0.0.1'));
check('email_sent flag set', $row && (int) $row['email_sent'] === 1);
$mail = lastMail();
check('notification sent to staff with Reply-To', $mail && $mail['to'] === 'staff@example.com' && $mail['replyTo'] === 'test.user@example.com');

$r = http('POST', '/v1/contact', ['firstName' => "Evil\r\nBcc: x@evil.example"] + $validContact, $o);
$row = $pdo->query('SELECT first_name FROM enquiries ORDER BY id DESC LIMIT 1')->fetch();
check('CR/LF stripped from single-line fields', $r['status'] === 200 && !preg_match('/[\r\n]/', $row['first_name']));

$pdo->exec('DELETE FROM rate_limit_hits');
$codes = [];
for ($i = 0; $i < 6; $i++) {
    $codes[] = http('POST', '/v1/contact', $validContact, $o)['status'];
}
check('6th request in window is rate limited (429)', $codes === [200, 200, 200, 200, 200, 429], implode(',', $codes));
$pdo->exec('DELETE FROM rate_limit_hits');

echo "Newsletter double opt-in\n";
$email = 'reader' . random_int(1000, 9999) . '@example.com';
$r = http('POST', '/v1/newsletter/subscribe', ['email' => $email, 'optIn' => false, 'turnstileToken' => 'pass-newsletter'], $o);
check('opt-in is required (422)', $r['status'] === 422 && isset($r['body']['error']['fields']['optIn']));
$r = http('POST', '/v1/newsletter/subscribe', ['email' => $email, 'optIn' => 'true', 'turnstileToken' => 'pass-newsletter'], $o);
check('opt-in must be boolean true', $r['status'] === 422);

$r = http('POST', '/v1/newsletter/subscribe', ['email' => $email, 'optIn' => true, 'turnstileToken' => 'pass-newsletter'], $o);
check('subscribe returns 200 check_inbox', $r['status'] === 200 && $r['body']['status'] === 'check_inbox');
$sub = $pdo->query("SELECT * FROM newsletter_subscribers WHERE email = " . $pdo->quote($email))->fetch();
check('subscriber is pending', $sub && $sub['status'] === 'pending');
check('consent text recorded', $sub && str_starts_with($sub['consent_text'], 'I agree to receive'));
$mail = lastMail();
preg_match('/token=([a-f0-9]{64})/', (string) ($mail['body'] ?? ''), $m);
$token = $m[1] ?? '';
check('confirmation email contains link token', $mail && $mail['to'] === $email && $token !== '');
check('only the token hash is stored', $sub && $sub['confirm_token_hash'] === hash('sha256', $token) && $sub['confirm_token_hash'] !== $token);

$r = http('POST', '/v1/newsletter/confirm', ['token' => str_repeat('0', 64)], $o);
check('unknown token returns 400', $r['status'] === 400 && $r['body']['error']['code'] === 'invalid_token');
$r = http('POST', '/v1/newsletter/confirm', ['token' => $token], $o);
check('confirm returns 200', $r['status'] === 200 && $r['body']['status'] === 'confirmed');
$sub = $pdo->query("SELECT * FROM newsletter_subscribers WHERE email = " . $pdo->quote($email))->fetch();
check('subscriber is confirmed and token cleared', $sub['status'] === 'confirmed' && $sub['confirm_token_hash'] === null);
$r = http('POST', '/v1/newsletter/confirm', ['token' => $token], $o);
check('token cannot be reused', $r['status'] === 400);

$mailCountBefore = count(array_filter(explode("\n", (string) @file_get_contents($logDir . '/mail.log'))));
$r = http('POST', '/v1/newsletter/subscribe', ['email' => strtoupper($email), 'optIn' => true, 'turnstileToken' => 'pass-newsletter'], $o);
$mailCountAfter = count(array_filter(explode("\n", (string) @file_get_contents($logDir . '/mail.log'))));
check('re-subscribing a confirmed email gives the same response', $r['status'] === 200 && $r['body']['status'] === 'check_inbox');
check('no duplicate email sent to confirmed subscriber', $mailCountAfter === $mailCountBefore);

// Expired token
$pdo->exec("UPDATE newsletter_subscribers SET status='pending', confirm_token_hash='" . hash('sha256', str_repeat('e', 64)) . "', confirm_expires_at = UTC_TIMESTAMP() - INTERVAL 1 DAY WHERE email = " . $pdo->quote($email));
$r = http('POST', '/v1/newsletter/confirm', ['token' => str_repeat('e', 64)], $o);
check('expired token rejected', $r['status'] === 400);
$pdo->exec("UPDATE newsletter_subscribers SET status='confirmed', confirm_token_hash=NULL, confirm_expires_at=NULL WHERE email = " . $pdo->quote($email));

echo "Unsubscribe and export\n";
$id = (int) $sub['id'];
$appKey = str_repeat('ab', 32);
$sig = substr(hash_hmac('sha256', 'unsubscribe|' . $id . '|' . $email, $appKey), 0, 40);
$r = http('POST', '/v1/newsletter/unsubscribe', ['token' => $id . '.' . str_repeat('0', 40)], $o);
check('forged unsubscribe token rejected', $r['status'] === 400);
$r = http('POST', '/v1/newsletter/unsubscribe', ['token' => $id . '.' . $sig], $o);
check('valid unsubscribe returns 200', $r['status'] === 200 && $r['body']['status'] === 'unsubscribed');
$sub = $pdo->query("SELECT status FROM newsletter_subscribers WHERE id = {$id}")->fetch();
check('subscriber is unsubscribed', $sub['status'] === 'unsubscribed');
$r = http('POST', '/v1/newsletter/unsubscribe', ['token' => $id . '.' . $sig], $o);
check('unsubscribe is idempotent', $r['status'] === 200);

$r = http('POST', '/v1/newsletter/subscribe', ['email' => $email, 'optIn' => true, 'turnstileToken' => 'pass-newsletter'], $o);
$sub = $pdo->query("SELECT status FROM newsletter_subscribers WHERE id = {$id}")->fetch();
check('re-subscribing after unsubscribe needs confirmation again', $r['status'] === 200 && $sub['status'] === 'pending');

echo "\n{$passed} passed, {$failed} failed\n";
exit($failed === 0 ? 0 : 1);
