<?php
/**
 * Loads the API classes. Kept outside public_html.
 */
declare(strict_types=1);

if (PHP_VERSION_ID < 80100) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo '{"ok":false,"error":{"code":"server_error","message":"PHP 8.1 or newer is required."}}';
    exit;
}

spl_autoload_register(static function (string $class): void {
    $prefix = 'Aaemi\\Api\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

define('AAEMI_API_APP_DIR', __DIR__);
