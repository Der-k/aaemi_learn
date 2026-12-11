<?php
/**
 * Exports confirmed newsletter subscribers as CSV, with a personal unsubscribe link for each.
 * Run from cPanel Terminal (or SSH):
 *   php ~/aaemi-api/bin/export-subscribers.php > subscribers.csv
 * Import the CSV into your mailing tool and use the unsubscribe_url column in every newsletter.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/bootstrap.php';

use Aaemi\Api\Config;
use Aaemi\Api\Database;
use Aaemi\Api\Security\Tokens;

$config = Config::load(getenv('AAEMI_API_CONFIG') ?: dirname(__DIR__) . '/config.php');
$db = new Database($config);
$tokens = new Tokens($config->string('app_key'));
$site = rtrim($config->string('site_url'), '/');

$stmt = $db->pdo()->query(
    "SELECT id, email, confirmed_at FROM newsletter_subscribers WHERE status = 'confirmed' ORDER BY confirmed_at"
);

$out = fopen('php://stdout', 'w');
fputcsv($out, ['email', 'confirmed_at_utc', 'unsubscribe_url'], ',', '"', '\\');
foreach ($stmt as $row) {
    $url = $site . '/newsletter/unsubscribe/?token=' . $tokens->unsubscribeToken((int) $row['id'], (string) $row['email']);
    fputcsv($out, [$row['email'], $row['confirmed_at'], $url], ',', '"', '\\');
}
