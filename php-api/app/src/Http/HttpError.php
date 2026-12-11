<?php
declare(strict_types=1);

namespace Aaemi\Api\Http;

use RuntimeException;

/** An error that is safe to show to the client, with an HTTP status and a stable error code. */
final class HttpError extends RuntimeException
{
    /**
     * @param array<string, string> $fields Field-level validation messages.
     * @param array<string, string> $headers Extra response headers (e.g. Retry-After).
     */
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
        public readonly array $fields = [],
        public readonly array $headers = [],
    ) {
        parent::__construct($message, $status);
    }
}
