<?php
declare(strict_types=1);

namespace Aaemi\Api;

use RuntimeException;

/** Read-only access to config.php using dotted keys, e.g. $config->get('db.host'). */
final class Config
{
    /** @param array<string, mixed> $values */
    private function __construct(private readonly array $values)
    {
    }

    public static function load(string $path): self
    {
        if (!is_file($path)) {
            throw new RuntimeException("Config file not found: {$path}");
        }
        $values = require $path;
        if (!is_array($values)) {
            throw new RuntimeException('config.php must return an array.');
        }
        $config = new self($values);
        $config->assertNoPlaceholders($values);
        if (strlen((string) ($values['app_key'] ?? '')) < 32) {
            throw new RuntimeException("Config value 'app_key' must be at least 32 characters.");
        }
        return $config;
    }

    /** @param array<string, mixed> $values */
    public static function fromArray(array $values): self
    {
        return new self($values);
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $value = $this->values;
        foreach (explode('.', $key) as $part) {
            if (!is_array($value) || !array_key_exists($part, $value)) {
                return $default;
            }
            $value = $value[$part];
        }
        return $value;
    }

    public function string(string $key): string
    {
        $value = $this->get($key);
        if (!is_string($value) || $value === '') {
            throw new RuntimeException("Config value '{$key}' must be a non-empty string.");
        }
        return $value;
    }

    public function bool(string $key, bool $default = false): bool
    {
        return (bool) $this->get($key, $default);
    }

    public function isDevelopment(): bool
    {
        return $this->get('env') === 'development';
    }

    /** Refuse to run with template values left in place. */
    private function assertNoPlaceholders(array $values, string $path = ''): void
    {
        foreach ($values as $key => $value) {
            $full = $path === '' ? (string) $key : "{$path}.{$key}";
            if (is_array($value)) {
                $this->assertNoPlaceholders($value, $full);
            } elseif (is_string($value) && str_starts_with($value, 'CHANGE_ME')) {
                if ($full === 'turnstile.secret_key' && !$this->bool('turnstile.enabled', true)) {
                    continue;
                }
                throw new RuntimeException("Config value '{$full}' still has its placeholder. Edit config.php.");
            }
        }
    }
}
