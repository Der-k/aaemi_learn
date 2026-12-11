<?php
declare(strict_types=1);

namespace Aaemi\Api\Mail;

use Aaemi\Api\Config;

/** Plain-text email sender. Transport is chosen in config: 'mail' (PHP mail()) or 'log' (testing). */
final class Mailer
{
    public function __construct(private readonly Config $config, private readonly string $logDir)
    {
    }

    public function send(string $to, string $subject, string $body, ?string $replyTo = null): bool
    {
        // Header-injection guard: only single, valid addresses ever reach the headers.
        if (!self::safeAddress($to) || ($replyTo !== null && !self::safeAddress($replyTo))) {
            return false;
        }

        $fromAddress = $this->config->string('mail.from_address');
        $fromName = (string) $this->config->get('mail.from_name', 'AAEMI website');

        if ($this->config->get('mail.transport') === 'log') {
            $line = json_encode(compact('to', 'subject', 'body', 'replyTo') + ['time' => gmdate('c')], JSON_UNESCAPED_SLASHES);
            return @file_put_contents($this->logDir . '/mail.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX) !== false;
        }

        $headers = [
            'From' => sprintf('%s <%s>', mb_encode_mimeheader($fromName, 'UTF-8'), $fromAddress),
            'MIME-Version' => '1.0',
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Transfer-Encoding' => '8bit',
            'X-Mailer' => 'AAEMI-API',
        ];
        if ($replyTo !== null) {
            $headers['Reply-To'] = $replyTo;
        }

        return mail(
            $to,
            mb_encode_mimeheader($subject, 'UTF-8'),
            str_replace("\n", "\r\n", $body),
            $headers,
            '-f' . $fromAddress,
        );
    }

    private static function safeAddress(string $address): bool
    {
        return !preg_match('/[\r\n]/', $address) && filter_var($address, FILTER_VALIDATE_EMAIL) !== false;
    }
}
