<?php
declare(strict_types=1);

namespace Aaemi\Api\Security;

use Aaemi\Api\Config;
use Aaemi\Api\Http\HttpError;
use Aaemi\Api\Logger;

/** Server-side verification of Cloudflare Turnstile tokens. */
final class Turnstile
{
    public function __construct(private readonly Config $config, private readonly Logger $logger)
    {
    }

    public function verify(mixed $token, string $ip, string $expectedAction): void
    {
        if (!$this->config->bool('turnstile.enabled', true)) {
            return;
        }
        if (!is_string($token) || $token === '' || strlen($token) > 2048) {
            throw new HttpError(400, 'turnstile_required', 'Please complete the security check.');
        }

        $ch = curl_init($this->config->string('turnstile.verify_url'));
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query([
                'secret' => $this->config->string('turnstile.secret_key'),
                'response' => $token,
                'remoteip' => $ip,
            ]),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 8,
        ]);
        $raw = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($raw === false || $status !== 200) {
            $this->logger->error('Turnstile verification unavailable', ['status' => $status, 'curl' => $curlError]);
            throw new HttpError(503, 'turnstile_unavailable', 'The security check is unavailable. Please try again shortly.');
        }

        $result = json_decode((string) $raw, true);
        $success = is_array($result) && ($result['success'] ?? false) === true;
        // If the widget sent an action, it must match the form it came from.
        $actionOk = !isset($result['action']) || $result['action'] === '' || $result['action'] === $expectedAction;

        if (!$success || !$actionOk) {
            $codes = is_array($result['error-codes'] ?? null) ? implode(',', $result['error-codes']) : '';
            $this->logger->info('Turnstile rejected', ['codes' => $codes, 'action' => $expectedAction]);
            throw new HttpError(403, 'turnstile_failed', 'The security check failed. Please try again.');
        }
    }
}
