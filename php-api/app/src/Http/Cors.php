<?php
declare(strict_types=1);

namespace Aaemi\Api\Http;

/**
 * CORS for the static site. Only exact, configured origins are allowed.
 * State-changing requests (POST) must come from an allowed origin, which also
 * blocks simple cross-site form posts.
 */
final class Cors
{
    /** @param list<string> $allowedOrigins */
    public function __construct(private readonly array $allowedOrigins)
    {
    }

    /** Sends CORS headers. Returns true if the request was a preflight and has been answered. */
    public function handle(Request $request): bool
    {
        $origin = $request->origin();
        $allowed = $origin !== null && in_array($origin, $this->allowedOrigins, true);

        header('Vary: Origin');
        if ($allowed) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type');
            header('Access-Control-Max-Age: 600');
        }

        if ($request->method === 'OPTIONS') {
            if (!$allowed) {
                throw new HttpError(403, 'origin_not_allowed', 'This origin is not allowed.');
            }
            Response::noContent();
            return true;
        }

        if ($request->method === 'POST' && !$allowed) {
            throw new HttpError(403, 'origin_not_allowed', 'This origin is not allowed.');
        }

        return false;
    }
}
