<?php
declare(strict_types=1);

namespace Aaemi\Api\Controllers;

use Aaemi\Api\Catalogue\CatalogueBuilder;
use Aaemi\Api\Catalogue\CatalogueCache;
use Aaemi\Api\Context;
use Aaemi\Api\Http\HttpError;
use Aaemi\Api\Http\Request;
use Aaemi\Api\Http\Response;
use Aaemi\Api\Moodle\MoodleClient;
use Throwable;

/**
 * GET /v1/catalogue — public, read-only course catalogue for the website build.
 * Served from a short-lived cache. If Moodle is down, the last good copy is
 * served (marked stale) so a site rebuild never publishes an empty catalogue.
 */
final class CatalogueController
{
    public function __construct(private readonly Context $ctx)
    {
    }

    public function show(Request $request): void
    {
        $moodle = new MoodleClient($this->ctx->config);
        if (!$moodle->isConfigured()) {
            throw new HttpError(503, 'catalogue_not_configured', 'The course catalogue is not configured yet.');
        }

        $cache = new CatalogueCache(self::cacheDir($this->ctx));
        $ttl = (int) $this->ctx->config->get('catalogue.cache_seconds', 300);
        $cached = $cache->read();

        if ($cached !== null && $cached['age'] < $ttl) {
            $this->send($cached['data'], 'hit');
            return;
        }

        try {
            $builder = new CatalogueBuilder($this->ctx->config, $moodle, $this->ctx->logger);
            $catalogue = $builder->build();
            $cache->write($catalogue);
            $this->send($catalogue, 'miss');
        } catch (Throwable $e) {
            $this->ctx->logger->error('Catalogue build failed', ['type' => $e::class, 'message' => $e->getMessage()]);
            if ($cached !== null) {
                $this->send($cached['data'], 'stale');
                return;
            }
            throw new HttpError(502, 'catalogue_unavailable', 'The course catalogue is temporarily unavailable.');
        }
    }

    public static function cacheDir(Context $ctx): string
    {
        return (string) $ctx->config->get('catalogue.cache_dir', AAEMI_API_APP_DIR . '/cache');
    }

    private function send(array $catalogue, string $cacheStatus): void
    {
        // Warnings mention internal Moodle ids; they go to the cron output and log, not the public response.
        unset($catalogue['warnings']);
        Response::json(200, ['ok' => true] + $catalogue, [
            'Cache-Control' => 'public, max-age=60',
            'X-Catalogue-Cache' => $cacheStatus,
        ]);
    }
}
