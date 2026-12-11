<?php
/**
 * AAEMI forms API configuration.
 *
 * Copy this file to config.php in the same folder and fill in real values.
 * config.php holds secrets: it must stay OUTSIDE public_html and out of git.
 * The API refuses to run while any value still starts with "CHANGE_ME".
 */
declare(strict_types=1);

return [
    // 'production' or 'development'. Development adds detail to the log only, never to responses.
    'env' => 'production',

    // Public website address, used to build links in emails (no trailing slash).
    'site_url' => 'https://www.example.com',

    // Browser origins allowed to call the API (exact match, no trailing slash).
    // Add your Cloudflare Pages preview domain while testing.
    'allowed_origins' => [
        'https://www.example.com',
        // 'https://aaemi-web.pages.dev',
        // 'http://localhost:3000',
    ],

    // cPanel > MySQL Databases. cPanel prefixes names with your account name.
    'db' => [
        'host' => 'localhost',
        'port' => 3306,
        'name' => 'CHANGE_ME_cpaneluser_aaemi',
        'user' => 'CHANGE_ME_cpaneluser_aaemi',
        'password' => 'CHANGE_ME',
    ],

    // 64 random hex characters. Generate with: php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
    // Used to hash IP addresses and sign unsubscribe links. Changing it invalidates old unsubscribe links.
    'app_key' => 'CHANGE_ME',

    // Cloudflare dashboard > Turnstile. The SECRET key goes here; the SITE key goes in the frontend.
    'turnstile' => [
        'enabled' => true,
        'secret_key' => 'CHANGE_ME',
        'verify_url' => 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    ],

    'mail' => [
        // 'mail' uses PHP mail() (works on most cPanel hosts). 'log' writes emails to logs/mail.log (testing only).
        'transport' => 'mail',
        // Must be an address on your own domain, or mail may be rejected as spam.
        'from_address' => 'no-reply@aaemi.com.au',
        'from_name' => 'AAEMI website',
        // Where contact-form enquiries are sent.
        'enquiries_to' => 'CHANGE_ME@aaemi.com.au',
    ],

    // Requests allowed per IP address per window.
    'rate_limits' => [
        'contact' => ['max' => 5, 'window_seconds' => 600],
        'newsletter' => ['max' => 5, 'window_seconds' => 600],
        'newsletter_token' => ['max' => 20, 'window_seconds' => 600],
    ],

    // Only set true if aaemi.com.au itself is proxied through Cloudflare (orange cloud);
    // then the real visitor IP is in the CF-Connecting-IP header.
    'trust_cloudflare_ip_header' => false,

    // Moodle web service (Module 3). Leave the token empty until Moodle is set up;
    // the forms keep working and /v1/catalogue answers 503 until then.
    'moodle' => [
        'url' => 'https://aaemi.com.au/moodle',
        // Token for the dedicated "AAEMI website (read only)" external service. Secret.
        'token' => '',
        'timeout_seconds' => 20,
        // Optional: only publish these Moodle category ids. Empty = every visible category.
        'category_ids' => [],
    ],

    'catalogue' => [
        // How long /v1/catalogue serves its cached copy before asking Moodle again.
        'cache_seconds' => 300,
        'cache_dir' => __DIR__ . '/cache',
    ],

    'cloudflare' => [
        // Cloudflare Pages > Settings > Builds > Deploy hooks. Secret: anyone with it can trigger builds.
        // Used by bin/check-catalogue.php (cron). Leave empty to disable automatic rebuilds.
        'deploy_hook_url' => '',
    ],

    'log_dir' => __DIR__ . '/logs',
];
