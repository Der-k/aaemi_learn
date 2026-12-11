<?php
declare(strict_types=1);

namespace Aaemi\Api\Controllers;

use Aaemi\Api\Context;
use Aaemi\Api\Http\HttpError;
use Aaemi\Api\Http\Request;
use Aaemi\Api\Http\Response;
use Aaemi\Api\Security\Tokens;
use Aaemi\Api\Validator;

/**
 * Newsletter with double opt-in:
 *   POST /v1/newsletter/subscribe   -> pending + confirmation email
 *   POST /v1/newsletter/confirm     -> confirmed (token from the email link)
 *   POST /v1/newsletter/unsubscribe -> unsubscribed (signed token)
 * Links in emails open static pages on the website, which POST here when the user
 * clicks a button. This stops email link scanners from confirming or unsubscribing.
 */
final class NewsletterController
{
    /** Must match the checkbox label in components/blocks/NewsletterSignup.tsx. */
    public const CONSENT_TEXT = 'I agree to receive training news and updates from AAEMI. I can unsubscribe at any time.';
    private const CONFIRM_DAYS = 7;

    public function __construct(private readonly Context $ctx)
    {
    }

    public function subscribe(Request $request): void
    {
        $data = $request->json();
        $ip = $request->ip($this->ctx->config->bool('trust_cloudflare_ip_header'));
        $ipHash = $this->ctx->tokens->ipHash($ip);

        if (!empty($data['website'])) {
            Response::ok(['status' => 'check_inbox']);
            return;
        }

        $limit = $this->ctx->config->get('rate_limits.newsletter');
        $this->ctx->rateLimiter->hit('newsletter', $ipHash, (int) $limit['max'], (int) $limit['window_seconds']);

        $v = new Validator($data);
        $email = $v->email('email');
        $v->mustBeTrue('optIn', 'Please confirm you want to receive our emails.');
        $v->throwIfInvalid();

        $this->ctx->turnstile->verify($data['turnstileToken'] ?? null, $ip, 'newsletter');

        $existing = $this->ctx->db->one(
            'SELECT id, status FROM newsletter_subscribers WHERE email = :email',
            ['email' => $email],
        );

        // Same response in every case, so the form can't be used to discover who is subscribed.
        if ($existing !== null && $existing['status'] === 'confirmed') {
            Response::ok(['status' => 'check_inbox']);
            return;
        }

        $token = Tokens::random();
        $params = [
            'email' => $email,
            'hash' => Tokens::hash($token),
            'days' => self::CONFIRM_DAYS,
            'consent' => self::CONSENT_TEXT,
            'ip' => $ipHash,
        ];

        if ($existing === null) {
            $this->ctx->db->execute(
                "INSERT INTO newsletter_subscribers
                   (email, status, confirm_token_hash, confirm_expires_at, consent_text, consent_ip_hash, created_at, updated_at)
                 VALUES (:email, 'pending', :hash, UTC_TIMESTAMP() + INTERVAL :days DAY, :consent, :ip, UTC_TIMESTAMP(), UTC_TIMESTAMP())",
                $params,
            );
        } else {
            // Pending (resend) or previously unsubscribed (must confirm again).
            $this->ctx->db->execute(
                "UPDATE newsletter_subscribers
                    SET status = 'pending', confirm_token_hash = :hash,
                        confirm_expires_at = UTC_TIMESTAMP() + INTERVAL :days DAY,
                        consent_text = :consent, consent_ip_hash = :ip, updated_at = UTC_TIMESTAMP()
                  WHERE email = :email",
                $params,
            );
        }

        $link = rtrim($this->ctx->config->string('site_url'), '/') . '/newsletter/confirm/?token=' . $token;
        $body = implode("\n", [
            'Hello,',
            '',
            'Please confirm that you want to receive training news and updates from AAEMI:',
            '',
            $link,
            '',
            'This link expires in ' . self::CONFIRM_DAYS . ' days.',
            'If you did not sign up, ignore this email and you will not be subscribed.',
            '',
            'AAEMI',
        ]);

        if (!$this->ctx->mailer->send($email, 'Please confirm your AAEMI subscription', $body)) {
            $this->ctx->logger->error('Newsletter confirmation email failed', ['subscriber_existing' => $existing !== null]);
        }

        Response::ok(['status' => 'check_inbox']);
    }

    public function confirm(Request $request): void
    {
        $data = $request->json();
        $this->limitTokenRequests($request);

        $token = $data['token'] ?? null;
        if (!is_string($token) || !Tokens::looksLikeRandomToken($token)) {
            throw new HttpError(400, 'invalid_token', 'This confirmation link is not valid.');
        }

        $updated = $this->ctx->db->execute(
            "UPDATE newsletter_subscribers
                SET status = 'confirmed', confirmed_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP(),
                    confirm_token_hash = NULL, confirm_expires_at = NULL
              WHERE confirm_token_hash = :hash AND status = 'pending' AND confirm_expires_at > UTC_TIMESTAMP()",
            ['hash' => Tokens::hash($token)],
        );

        if ($updated !== 1) {
            throw new HttpError(400, 'invalid_token', 'This confirmation link is not valid or has expired. Please subscribe again.');
        }

        Response::ok(['status' => 'confirmed']);
    }

    public function unsubscribe(Request $request): void
    {
        $data = $request->json();
        $this->limitTokenRequests($request);

        $parsed = is_string($data['token'] ?? null) ? Tokens::parseUnsubscribeToken($data['token']) : null;
        if ($parsed === null) {
            throw new HttpError(400, 'invalid_token', 'This unsubscribe link is not valid.');
        }
        [$id, $signature] = $parsed;

        $row = $this->ctx->db->one('SELECT id, email FROM newsletter_subscribers WHERE id = :id', ['id' => $id]);
        if ($row === null || !$this->ctx->tokens->verifyUnsubscribeSignature($id, (string) $row['email'], $signature)) {
            throw new HttpError(400, 'invalid_token', 'This unsubscribe link is not valid.');
        }

        $this->ctx->db->execute(
            "UPDATE newsletter_subscribers
                SET status = 'unsubscribed', unsubscribed_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP(),
                    confirm_token_hash = NULL, confirm_expires_at = NULL
              WHERE id = :id AND status <> 'unsubscribed'",
            ['id' => $id],
        );

        Response::ok(['status' => 'unsubscribed']);
    }

    private function limitTokenRequests(Request $request): void
    {
        $ipHash = $this->ctx->tokens->ipHash($request->ip($this->ctx->config->bool('trust_cloudflare_ip_header')));
        $limit = $this->ctx->config->get('rate_limits.newsletter_token');
        $this->ctx->rateLimiter->hit('newsletter_token', $ipHash, (int) $limit['max'], (int) $limit['window_seconds']);
    }
}
