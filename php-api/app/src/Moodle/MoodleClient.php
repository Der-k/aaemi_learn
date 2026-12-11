<?php
declare(strict_types=1);

namespace Aaemi\Api\Moodle;

use Aaemi\Api\Config;

/**
 * Calls Moodle's REST web service. The token is sent in the POST body (never in
 * a URL), so it doesn't end up in server logs, and is never returned to clients.
 */
final class MoodleClient
{
    public function __construct(private readonly Config $config)
    {
    }

    public function isConfigured(): bool
    {
        return trim((string) $this->config->get('moodle.url', '')) !== ''
            && trim((string) $this->config->get('moodle.token', '')) !== '';
    }

    public function baseUrl(): string
    {
        return rtrim((string) $this->config->get('moodle.url', ''), '/');
    }

    /**
     * @param array<string, mixed> $params
     * @return mixed Decoded JSON
     */
    public function call(string $function, array $params = []): mixed
    {
        if (!$this->isConfigured()) {
            throw new MoodleException('not_configured', 'Moodle URL or token is not set in config.php.');
        }

        $ch = curl_init($this->baseUrl() . '/webservice/rest/server.php?moodlewsrestformat=json');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query(
                ['wstoken' => (string) $this->config->get('moodle.token'), 'wsfunction' => $function] + $params,
            ),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => (int) $this->config->get('moodle.timeout_seconds', 20),
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $raw = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($raw === false) {
            throw new MoodleException('unreachable', "Moodle could not be reached ({$curlError}).");
        }
        if ($status !== 200) {
            throw new MoodleException('http_' . $status, "Moodle returned HTTP {$status} for {$function}.");
        }

        $data = json_decode((string) $raw, true);
        if ($data === null && trim((string) $raw) !== 'null') {
            throw new MoodleException('invalid_json', "Moodle returned a non-JSON response for {$function}.");
        }
        // Moodle reports errors with HTTP 200 and an "exception" object.
        if (is_array($data) && isset($data['exception'])) {
            $code = (string) ($data['errorcode'] ?? 'moodle_error');
            throw new MoodleException($code, "Moodle error in {$function}: {$code}");
        }
        return $data;
    }
}
