<?php
declare(strict_types=1);

namespace Aaemi\Api\Security;

/** Random tokens, one-way hashes and signed unsubscribe tokens. */
final class Tokens
{
    public function __construct(private readonly string $appKey)
    {
    }

    /** 64 hex characters of cryptographically secure randomness. */
    public static function random(): string
    {
        return bin2hex(random_bytes(32));
    }

    /** Only the hash of a token is stored, so a database leak can't be used to confirm subscriptions. */
    public static function hash(string $token): string
    {
        return hash('sha256', $token);
    }

    public static function looksLikeRandomToken(string $token): bool
    {
        return (bool) preg_match('/^[a-f0-9]{64}$/', $token);
    }

    /** Keyed hash of an IP address: lets us rate-limit without storing raw IPs. */
    public function ipHash(string $ip): string
    {
        return hash_hmac('sha256', 'ip|' . $ip, $this->appKey);
    }

    /** "<id>.<signature>" — stateless, never expires, tied to the subscriber's email. */
    public function unsubscribeToken(int $subscriberId, string $email): string
    {
        return $subscriberId . '.' . $this->unsubscribeSignature($subscriberId, $email);
    }

    /** @return array{0:int,1:string}|null [id, signature] */
    public static function parseUnsubscribeToken(string $token): ?array
    {
        if (!preg_match('/^(\d{1,19})\.([a-f0-9]{40})$/', $token, $m)) {
            return null;
        }
        return [(int) $m[1], $m[2]];
    }

    public function verifyUnsubscribeSignature(int $subscriberId, string $email, string $signature): bool
    {
        return hash_equals($this->unsubscribeSignature($subscriberId, $email), $signature);
    }

    private function unsubscribeSignature(int $subscriberId, string $email): string
    {
        return substr(hash_hmac('sha256', 'unsubscribe|' . $subscriberId . '|' . strtolower($email), $this->appKey), 0, 40);
    }
}
