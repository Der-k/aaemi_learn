<?php
declare(strict_types=1);

namespace Aaemi\Api\Http;

final class Response
{
    /**
     * @param array<string, mixed> $body
     * @param array<string, string> $headers
     */
    public static function json(int $status, array $body, array $headers = []): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: no-referrer');
        header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
        foreach ($headers as $name => $value) {
            header("{$name}: {$value}");
        }
        echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    public static function ok(array $data = []): void
    {
        self::json(200, ['ok' => true] + $data);
    }

    public static function error(HttpError $e): void
    {
        $error = ['code' => $e->errorCode, 'message' => $e->getMessage()];
        if ($e->fields !== []) {
            $error['fields'] = $e->fields;
        }
        self::json($e->status, ['ok' => false, 'error' => $error], $e->headers);
    }

    public static function noContent(): void
    {
        http_response_code(204);
    }
}
