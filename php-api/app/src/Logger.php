<?php
declare(strict_types=1);

namespace Aaemi\Api;

/**
 * Appends JSON lines to logs/app.log. Never log form contents or email addresses.
 */
final class Logger
{
    public function __construct(private readonly string $dir)
    {
    }

    /** @param array<string, scalar|null> $context */
    public function error(string $message, array $context = []): void
    {
        $this->write('error', $message, $context);
    }

    /** @param array<string, scalar|null> $context */
    public function info(string $message, array $context = []): void
    {
        $this->write('info', $message, $context);
    }

    private function write(string $level, string $message, array $context): void
    {
        if (!is_dir($this->dir)) {
            @mkdir($this->dir, 0750, true);
        }
        $line = json_encode([
            'time' => gmdate('c'),
            'level' => $level,
            'message' => $message,
            'context' => $context,
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        @file_put_contents($this->dir . '/app.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX);
    }
}
