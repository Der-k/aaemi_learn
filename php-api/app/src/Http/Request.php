<?php
declare(strict_types=1);

namespace Aaemi\Api\Http;

final class Request
{
    private const MAX_BODY_BYTES = 65536;

    /** @param array<string, string> $headers Lower-cased header names. */
    private function __construct(
        public readonly string $method,
        public readonly string $path,
        private readonly array $headers,
        private readonly string $remoteAddr,
    ) {
    }

    public static function fromGlobals(): self
    {
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (is_string($value) && str_starts_with($key, 'HTTP_')) {
                $headers[strtolower(str_replace('_', '-', substr($key, 5)))] = $value;
            }
        }
        if (isset($_SERVER['CONTENT_TYPE'])) {
            $headers['content-type'] = (string) $_SERVER['CONTENT_TYPE'];
        }
        if (isset($_SERVER['CONTENT_LENGTH'])) {
            $headers['content-length'] = (string) $_SERVER['CONTENT_LENGTH'];
        }

        // Path relative to the folder index.php lives in, e.g. "/v1/contact" for /api/v1/contact.
        $uriPath = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
        // Under Apache, SCRIPT_NAME is e.g. "/api/index.php". PHP's built-in server sets it to the
        // request path instead, so only strip a base folder when it really points at index.php.
        $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
        $base = str_ends_with($script, '/index.php') ? rtrim(dirname($script), '/') : '';
        if ($base !== '' && str_starts_with($uriPath, $base)) {
            $uriPath = substr($uriPath, strlen($base));
        }
        $path = '/' . trim($uriPath, '/');

        return new self(
            strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET')),
            $path,
            $headers,
            (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'),
        );
    }

    public function header(string $name): ?string
    {
        return $this->headers[strtolower($name)] ?? null;
    }

    public function origin(): ?string
    {
        return $this->header('origin');
    }

    public function userAgent(): ?string
    {
        $ua = $this->header('user-agent');
        return $ua === null ? null : mb_substr($ua, 0, 255);
    }

    public function ip(bool $trustCloudflare): string
    {
        if ($trustCloudflare) {
            $cf = $this->header('cf-connecting-ip');
            if ($cf !== null && filter_var($cf, FILTER_VALIDATE_IP)) {
                return $cf;
            }
        }
        return $this->remoteAddr;
    }

    /**
     * Parses a JSON object body.
     * @return array<string, mixed>
     */
    public function json(): array
    {
        $contentType = strtolower($this->header('content-type') ?? '');
        if (!str_starts_with($contentType, 'application/json')) {
            throw new HttpError(415, 'unsupported_media_type', 'Send the request body as JSON.');
        }
        if ((int) ($this->header('content-length') ?? 0) > self::MAX_BODY_BYTES) {
            throw new HttpError(413, 'payload_too_large', 'The request is too large.');
        }
        $raw = file_get_contents('php://input', false, null, 0, self::MAX_BODY_BYTES + 1);
        if ($raw === false || strlen($raw) > self::MAX_BODY_BYTES) {
            throw new HttpError(413, 'payload_too_large', 'The request is too large.');
        }
        try {
            $data = json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new HttpError(400, 'invalid_json', 'The request body is not valid JSON.');
        }
        if (!is_array($data) || array_is_list($data) && $data !== []) {
            throw new HttpError(400, 'invalid_json', 'The request body must be a JSON object.');
        }
        return $data;
    }
}
