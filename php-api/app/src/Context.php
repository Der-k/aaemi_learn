<?php
declare(strict_types=1);

namespace Aaemi\Api;

use Aaemi\Api\Mail\Mailer;
use Aaemi\Api\Security\RateLimiter;
use Aaemi\Api\Security\Tokens;
use Aaemi\Api\Security\Turnstile;

/** Shared services, built once per request. */
final class Context
{
    public readonly Database $db;
    public readonly Logger $logger;
    public readonly Tokens $tokens;
    public readonly RateLimiter $rateLimiter;
    public readonly Turnstile $turnstile;
    public readonly Mailer $mailer;

    public function __construct(public readonly Config $config)
    {
        $logDir = (string) $config->get('log_dir', AAEMI_API_APP_DIR . '/logs');
        $this->logger = new Logger($logDir);
        $this->db = new Database($config);
        $this->tokens = new Tokens($config->string('app_key'));
        $this->rateLimiter = new RateLimiter($this->db);
        $this->turnstile = new Turnstile($config, $this->logger);
        $this->mailer = new Mailer($config, $logDir);
    }
}
