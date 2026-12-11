<?php
// Stand-in for a Cloudflare Pages deploy hook (tests only). Records each call.
declare(strict_types=1);

$logDir = getenv('TEST_LOG_DIR') ?: sys_get_temp_dir();
if (is_file($logDir . '/hook-fail')) {
    http_response_code(500);
    exit;
}
file_put_contents($logDir . '/hook-calls.log', gmdate('c') . ' ' . ($_SERVER['REQUEST_METHOD'] ?? '') . PHP_EOL, FILE_APPEND);
header('Content-Type: application/json');
echo '{"success":true}';
