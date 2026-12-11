<?php
declare(strict_types=1);

namespace Aaemi\Api\Security;

use Aaemi\Api\Database;
use Aaemi\Api\Http\HttpError;

/** Fixed-window rate limit per (bucket, hashed IP), stored in MySQL. */
final class RateLimiter
{
    public function __construct(private readonly Database $db)
    {
    }

    public function hit(string $bucket, string $ipHash, int $max, int $windowSeconds): void
    {
        // Occasionally purge old rows so the table stays small.
        if (random_int(1, 50) === 1) {
            $this->db->execute('DELETE FROM rate_limit_hits WHERE created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY');
        }

        $row = $this->db->one(
            'SELECT COUNT(*) AS n FROM rate_limit_hits
             WHERE bucket = :bucket AND ip_hash = :ip AND created_at > UTC_TIMESTAMP() - INTERVAL :win SECOND',
            ['bucket' => $bucket, 'ip' => $ipHash, 'win' => $windowSeconds],
        );

        if ((int) ($row['n'] ?? 0) >= $max) {
            throw new HttpError(429, 'rate_limited', 'Too many requests. Please try again later.', [], [
                'Retry-After' => (string) $windowSeconds,
            ]);
        }

        $this->db->execute(
            'INSERT INTO rate_limit_hits (bucket, ip_hash, created_at) VALUES (:bucket, :ip, UTC_TIMESTAMP())',
            ['bucket' => $bucket, 'ip' => $ipHash],
        );
    }
}
