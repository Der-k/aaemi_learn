<?php
/**
 * Front controller. Upload this file and .htaccess to public_html/api/.
 * Everything else lives outside the web root, by default in /home/<user>/aaemi-api/.
 * Optional environment variables (used by the local tests):
 *   AAEMI_API_APP_DIR  folder containing bootstrap.php, src/ and config.php
 *   AAEMI_API_CONFIG   full path to an alternative config file
 */
declare(strict_types=1);

$appDir = getenv('AAEMI_API_APP_DIR') ?: dirname(__DIR__, 2) . '/aaemi-api';

require $appDir . '/bootstrap.php';

\Aaemi\Api\App::run(getenv('AAEMI_API_CONFIG') ?: $appDir . '/config.php');
