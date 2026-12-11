<?php
declare(strict_types=1);

namespace Aaemi\Api\Catalogue;

/** File cache for the built catalogue, so Moodle isn't queried on every request. */
final class CatalogueCache
{
    public function __construct(private readonly string $dir)
    {
    }

    /** @return array{data: array<string, mixed>, age: int}|null */
    public function read(): ?array
    {
        $file = $this->file();
        if (!is_file($file)) {
            return null;
        }
        $data = json_decode((string) file_get_contents($file), true);
        if (!is_array($data)) {
            return null;
        }
        return ['data' => $data, 'age' => max(0, time() - (int) filemtime($file))];
    }

    /** Atomic write: readers never see a half-written file. */
    public function write(array $catalogue): void
    {
        if (!is_dir($this->dir)) {
            mkdir($this->dir, 0750, true);
        }
        $tmp = $this->file() . '.' . bin2hex(random_bytes(4)) . '.tmp';
        file_put_contents($tmp, json_encode($catalogue, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
        rename($tmp, $this->file());
    }

    public function readHash(): ?string
    {
        $file = $this->dir . '/catalogue.hash';
        return is_file($file) ? trim((string) file_get_contents($file)) : null;
    }

    public function writeHash(string $hash): void
    {
        if (!is_dir($this->dir)) {
            mkdir($this->dir, 0750, true);
        }
        file_put_contents($this->dir . '/catalogue.hash', $hash, LOCK_EX);
    }

    private function file(): string
    {
        return $this->dir . '/catalogue.json';
    }
}
