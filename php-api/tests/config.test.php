<?php
// Test-only configuration used by tests/run-tests.sh. Never deploy this file.
declare(strict_types=1);

return [
    'env' => 'development',
    'site_url' => 'http://localhost:4173',
    'allowed_origins' => ['http://localhost:4173', 'http://localhost:3000'],
    'db' => [
        'host' => getenv('TEST_DB_HOST') ?: '127.0.0.1',
        'port' => (int) (getenv('TEST_DB_PORT') ?: 3306),
        'name' => getenv('TEST_DB_NAME') ?: 'aaemi_test',
        'user' => getenv('TEST_DB_USER') ?: 'aaemi',
        'password' => getenv('TEST_DB_PASS') ?: 'testpass',
    ],
    'app_key' => str_repeat('ab', 32),
    'turnstile' => [
        'enabled' => getenv('TEST_TURNSTILE') !== 'off',
        'secret_key' => 'test-secret',
        'verify_url' => 'http://127.0.0.1:8091/fake-turnstile.php',
    ],
    'mail' => [
        'transport' => 'log',
        'from_address' => 'no-reply@example.com',
        'from_name' => 'AAEMI test',
        'enquiries_to' => 'staff@example.com',
    ],
    'rate_limits' => [
        'contact' => ['max' => 5, 'window_seconds' => 600],
        'newsletter' => ['max' => 5, 'window_seconds' => 600],
        'newsletter_token' => ['max' => 20, 'window_seconds' => 600],
    ],
    'trust_cloudflare_ip_header' => false,
    'moodle' => [
        'url' => getenv('TEST_MOODLE_URL') ?: 'http://127.0.0.1:8092',
        'token' => 'test-moodle-token',
        'timeout_seconds' => 5,
        'category_ids' => [],
    ],
    'catalogue' => [
        'cache_seconds' => 300,
        'cache_dir' => (getenv('TEST_LOG_DIR') ?: sys_get_temp_dir() . '/aaemi-api-test-logs') . '/cache',
    ],
    'cloudflare' => [
        'deploy_hook_url' => 'http://127.0.0.1:8091/fake-hook.php',
    ],
    'log_dir' => getenv('TEST_LOG_DIR') ?: sys_get_temp_dir() . '/aaemi-api-test-logs',
];
