<?php
/**
 * Rebuild trigger. Run from cron every 15 minutes:
 *   php /home/<user>/aaemi-api/bin/check-catalogue.php
 *
 * Builds the catalogue fresh from Moodle. If anything changed since the
 * last run, it refreshes the API cache and calls the Cloudflare Pages deploy
 * hook so the static site rebuilds. If nothing changed, it does nothing.
 *
 * Options:
 *   --force    call the deploy hook even if nothing changed
 *   --dry-run  report what would happen without calling the hook or saving
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/bootstrap.php';

use Aaemi\Api\Catalogue\CatalogueBuilder;
use Aaemi\Api\Catalogue\CatalogueCache;
use Aaemi\Api\Config;
use Aaemi\Api\Context;
use Aaemi\Api\Controllers\CatalogueController;
use Aaemi\Api\Moodle\MoodleClient;

$force = in_array('--force', $argv, true);
$dryRun = in_array('--dry-run', $argv, true);

$config = Config::load(getenv('AAEMI_API_CONFIG') ?: dirname(__DIR__) . '/config.php');
$ctx = new Context($config);
$moodle = new MoodleClient($config);
$cache = new CatalogueCache(CatalogueController::cacheDir($ctx));

if (!$moodle->isConfigured()) {
    fwrite(STDERR, "Moodle is not configured in config.php (moodle.url / moodle.token).\n");
    exit(1);
}

try {
    $catalogue = (new CatalogueBuilder($config, $moodle, $ctx->logger))->build();
} catch (Throwable $e) {
    $ctx->logger->error('check-catalogue: build failed', ['type' => $e::class, 'message' => $e->getMessage()]);
    fwrite(STDERR, 'Catalogue build failed: ' . $e->getMessage() . "\n");
    exit(1);
}

if (count($catalogue['courses']) === 0) {
    // Never trigger a rebuild that would publish an empty catalogue.
    fwrite(STDERR, "Catalogue has no published courses; not triggering a rebuild.\n");
    exit(1);
}

$hash = CatalogueBuilder::contentHash($catalogue);
$changed = $hash !== $cache->readHash();
$summary = sprintf(
    '%d categories, %d courses, %d warnings',
    count($catalogue['categories']),
    count($catalogue['courses']),
    count($catalogue['warnings']),
);
foreach ($catalogue['warnings'] as $w) {
    echo "warning: {$w}\n";
}

if (!$changed && !$force) {
    echo "No changes ({$summary}).\n";
    exit(0);
}

if ($dryRun) {
    echo ($changed ? 'Changed' : 'Forced') . " — would refresh the cache and trigger a rebuild ({$summary}).\n";
    exit(0);
}

$cache->write($catalogue);

$hook = trim((string) $config->get('cloudflare.deploy_hook_url', ''));
if ($hook === '') {
    $cache->writeHash($hash);
    echo "Cache refreshed ({$summary}). No deploy hook configured, so the site was not rebuilt.\n";
    exit(0);
}

$ch = curl_init($hook);
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20]);
curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

if ($status >= 200 && $status < 300) {
    // Save the hash only after a successful trigger, so a failed call is retried on the next run.
    $cache->writeHash($hash);
    $ctx->logger->info('check-catalogue: rebuild triggered', ['courses' => count($catalogue['courses'])]);
    echo "Rebuild triggered ({$summary}).\n";
    exit(0);
}

$ctx->logger->error('check-catalogue: deploy hook failed', ['status' => $status]);
fwrite(STDERR, "Deploy hook failed with HTTP {$status}; will retry on the next run.\n");
exit(1);
