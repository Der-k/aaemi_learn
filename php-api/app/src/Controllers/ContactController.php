<?php
declare(strict_types=1);

namespace Aaemi\Api\Controllers;

use Aaemi\Api\Context;
use Aaemi\Api\Http\Request;
use Aaemi\Api\Http\Response;
use Aaemi\Api\Validator;

/** POST /v1/contact — stores an enquiry and emails it to AAEMI. */
final class ContactController
{
    public function __construct(private readonly Context $ctx)
    {
    }

    public function submit(Request $request): void
    {
        $data = $request->json();
        $ip = $request->ip($this->ctx->config->bool('trust_cloudflare_ip_header'));
        $ipHash = $this->ctx->tokens->ipHash($ip);

        // Honeypot: real users never see or fill this field. Pretend success so bots learn nothing.
        if (!empty($data['website'])) {
            Response::ok();
            return;
        }

        $limit = $this->ctx->config->get('rate_limits.contact');
        $this->ctx->rateLimiter->hit('contact', $ipHash, (int) $limit['max'], (int) $limit['window_seconds']);

        $v = new Validator($data);
        $firstName = $v->text('firstName', 'Enter your first name.', 100);
        $lastName = $v->text('lastName', 'Enter your last name.', 100);
        $company = $v->text('company', 'Company name is not valid.', 200, required: false);
        $email = $v->email('email');
        $phone = $v->phone('phone');
        $message = $v->text('enquiry', 'Tell us how we can help.', 5000, multiline: true);
        $v->throwIfInvalid();

        $this->ctx->turnstile->verify($data['turnstileToken'] ?? null, $ip, 'contact');

        $this->ctx->db->execute(
            'INSERT INTO enquiries (first_name, last_name, company, email, phone, message, ip_hash, user_agent, created_at)
             VALUES (:first, :last, :company, :email, :phone, :message, :ip, :ua, UTC_TIMESTAMP())',
            [
                'first' => $firstName,
                'last' => $lastName,
                'company' => $company,
                'email' => $email,
                'phone' => $phone,
                'message' => $message,
                'ip' => $ipHash,
                'ua' => $request->userAgent(),
            ],
        );
        $id = $this->ctx->db->lastInsertId();

        $body = implode("\n", [
            'New enquiry from the AAEMI website',
            '',
            "Name:    {$firstName} {$lastName}",
            'Company: ' . ($company ?? '-'),
            "Email:   {$email}",
            "Phone:   {$phone}",
            '',
            'Enquiry:',
            (string) $message,
            '',
            "Reference: #{$id} (stored in the enquiries table)",
            'Reply to this email to answer the sender directly.',
        ]);

        $sent = $this->ctx->mailer->send(
            $this->ctx->config->string('mail.enquiries_to'),
            "Website enquiry #{$id}: {$firstName} {$lastName}",
            $body,
            $email,
        );

        if ($sent) {
            $this->ctx->db->execute('UPDATE enquiries SET email_sent = 1 WHERE id = :id', ['id' => $id]);
        } else {
            // The enquiry is safely stored; staff can still see it in phpMyAdmin.
            $this->ctx->logger->error('Enquiry notification email failed', ['enquiry_id' => $id]);
        }

        Response::ok();
    }
}
