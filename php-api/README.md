# AAEMI API (PHP, cPanel)

A small API that sits between the static website and the server. It has two jobs:

- **Forms (Module 2):** makes the contact form and newsletter signup work. It stores submissions in MySQL, emails enquiries to AAEMI, sends newsletter confirmation emails (double opt-in), and checks Cloudflare Turnstile.
- **Course catalogue (Module 3):** reads the online courses from Moodle and publishes them at `GET /v1/catalogue` for the website build. A cron job rebuilds the site when anything changes. See [Module 3: Moodle catalogue](#module-3-moodle-catalogue).

- Plain PHP 8.1+, no framework and no Composer. It needs the `pdo_mysql` and `curl` extensions, which are standard on cPanel.
- One public file (`index.php`). Everything else, including secrets, lives outside `public_html`.

## Endpoints

All endpoints live under `https://aaemi.com.au/api`.

| Method | Path | Body (JSON) | Success |
|---|---|---|---|
| GET | `/v1/health` | none | `{ ok: true }` |
| GET | `/v1/catalogue` | none | categories and courses (contract v1) |
| POST | `/v1/contact` | `firstName, lastName, company?, email, phone, enquiry, turnstileToken, website` | `{ ok: true }` |
| POST | `/v1/newsletter/subscribe` | `email, optIn (true), turnstileToken, website` | `{ ok: true, status: "check_inbox" }` |
| POST | `/v1/newsletter/confirm` | `token` | `{ ok: true, status: "confirmed" }` |
| POST | `/v1/newsletter/unsubscribe` | `token` | `{ ok: true, status: "unsubscribed" }` |

`website` is a hidden honeypot field and must be empty.

Errors look like `{ ok: false, error: { code, message, fields? } }`, with these codes:

| HTTP | Codes |
|---|---|
| 400 | `invalid_json`, `turnstile_required`, `invalid_token` |
| 403 | `origin_not_allowed`, `turnstile_failed` |
| 404 / 405 | `not_found`, `method_not_allowed` |
| 413 | `payload_too_large` |
| 415 | `unsupported_media_type` |
| 422 | `validation_failed` (with `fields`) |
| 429 | `rate_limited` |
| 500 | `server_error` |
| 502 | `catalogue_unavailable` |
| 503 | `turnstile_unavailable`, `catalogue_not_configured` |

## Deploy to cPanel (one-time)

**1. Create the database.**
- In cPanel > MySQL Databases, create a database and a user with a strong password, and add the user to the database with ALL PRIVILEGES.
- In phpMyAdmin, select the database, open Import and import `app/sql/001_forms.sql`.
- Check that four tables now exist: `enquiries`, `newsletter_subscribers`, `rate_limit_hits` and `schema_migrations`.

**2. Upload the files.** Use File Manager or SFTP. Show hidden files so `.htaccess` is uploaded.

```
/home/<cpanel-user>/aaemi-api/          <- contents of php-api/app/  (NOT web-accessible)
    bootstrap.php  src/  sql/  bin/  logs/  config.example.php
/home/<cpanel-user>/public_html/api/    <- contents of php-api/public/
    index.php  .htaccess
```

If your folders are laid out differently, edit the `$appDir` line in `index.php`.

**3. Configure.**
- Copy `aaemi-api/config.example.php` to `aaemi-api/config.php` and fill in every value.
- The API refuses to run while any value still starts with `CHANGE_ME`.
- Generate `app_key` with `php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"`. You can run this in cPanel Terminal, or generate the key any other secure way.
- In `allowed_origins`, list the exact website address(es), e.g. `https://www.aaemi.com.au` and your `*.pages.dev` preview URL.
- In `mail.from_address`, use an address on the same domain as the hosting account so emails aren't flagged as spam. It helps to set up SPF and DKIM in cPanel > Email Deliverability.

**4. Set up Turnstile.**
- In the Cloudflare dashboard, go to Turnstile and add a widget with the website's hostnames.
- Put the **secret key** in `config.php`.
- Put the **site key** in the frontend's `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

**5. Lock down permissions.** Set `config.php` to `600` (or `640`) and the `logs/` folder to `750`.

**6. Test.**
- Open `https://aaemi.com.au/api/v1/health`. It should return `{"ok":true,...}`.
- Submit the contact form on the website and check that the email arrives.
- Check that the enquiry shows up in the `enquiries` table.

## Day-to-day

- **Enquiries:** they arrive by email and are also stored in the `enquiries` table (visible in phpMyAdmin). A row with `email_sent = 0` means the email failed and you should follow up from the table.
- **Newsletter list:** only `status = 'confirmed'` subscribers have opted in. To export them with a personal unsubscribe link each, run `php ~/aaemi-api/bin/export-subscribers.php > subscribers.csv`. Import that into your mailing tool and put the `unsubscribe_url` in every newsletter.
- **Logs:** `aaemi-api/logs/app.log` holds errors only. It contains no form contents or email addresses.

## Security notes

- Secrets live only in `config.php`, outside the web root. Never commit it; it's in `.gitignore`.
- Only origins listed in `allowed_origins` can POST, and the request body must be JSON.
- Every query uses prepared statements, and input is validated and cleaned on the server.
- Newsletter confirmation tokens are stored only as SHA-256 hashes, expire after 7 days, and work once. Unsubscribe tokens are HMAC-signed.
- Links in emails open pages on the website that need a button press before anything changes, so email security scanners can't confirm or unsubscribe people by opening links.
- IP addresses are stored only as keyed hashes, which is enough for rate limiting.
- The subscribe endpoint returns the same response whether or not an email is already on the list.
- If `aaemi.com.au` is proxied through Cloudflare (orange cloud), set `trust_cloudflare_ip_header` to `true` so rate limits use the real visitor IP.

## Local tests

You need PHP 8.1+ (with `pdo_mysql` and `curl`) and MySQL or MariaDB:

```sql
CREATE DATABASE aaemi_test CHARACTER SET utf8mb4;
CREATE USER 'aaemi'@'localhost' IDENTIFIED BY 'testpass';
CREATE USER 'aaemi'@'127.0.0.1' IDENTIFIED BY 'testpass';
GRANT ALL ON aaemi_test.* TO 'aaemi'@'localhost';
GRANT ALL ON aaemi_test.* TO 'aaemi'@'127.0.0.1';
```

Then run:

```bash
bash php-api/tests/run-tests.sh
```

This runs 94 checks. The forms suite (47) covers routing, CORS, request limits, validation, the honeypot, Turnstile pass/fail and per-form action, rate limiting, double opt-in, token expiry and reuse, and unsubscribe. The catalogue suite (47) runs against a fake Moodle in `tests/fake-moodle/` and covers field mapping, hidden courses, duplicate slugs, token leaks, caching, stale fallback, and the rebuild trigger.

**Testing with the real Turnstile widget:**
1. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` in `.env.local`.
2. Set `turnstile.secret_key` to `1x0000000000000000000000000000000AA` in a local config. These are Cloudflare's always-pass test keys.
3. Never use the test keys in production.

---

## Module 3: Moodle catalogue

### How it works

```
Moodle (courses + custom fields) ──> GET /api/v1/catalogue ──> website build (CATALOGUE_SOURCE=api)
                                            ^
cron every 15 min: bin/check-catalogue.php ─┘ if anything changed → Cloudflare deploy hook → site rebuilds
```

- All courses are online and self-paced in Moodle, so there are no dates, locations or sessions to manage.
- The website stays fully static. Courses are read **at build time**, and visitors only reach Moodle when they log in or enrol.
- The Moodle token lives only in `config.php` and is never returned by the API.
- If Moodle is down, `/v1/catalogue` serves its last good copy. With no copy at all, the website build stops, so Cloudflare keeps the previous version live. An empty or broken catalogue is never published.
- Trainers, news, testimonials, affiliates and downloads still come from the website repo (`content/`).

No database tables are needed for the catalogue.

### Step 1: Moodle web service (Site administration)

These menu paths are for Moodle 4.x.

1. **Enable web services:** General > Advanced features > tick **Enable web services**.
2. **Enable REST:** Server > Web services > Manage protocols > enable **REST protocol**.
3. **Create a service user:** Users > Add a new user, named `aaemi-website-api`, with a long random password. Nobody logs in as this user.
4. **Create a role:** Users > Permissions > Define roles > Add a new role.
   - Archetype: none. Context: **System**.
   - Allow `webservice/rest:use`, `moodle/category:viewcourselist` and `moodle/course:view`.
   - Then go to Users > Permissions > Assign system roles and give this role to the service user.
5. **Create the external service:** Server > Web services > External services > Add.
   - Name it "AAEMI website (read only)". Tick **Enabled** and **Authorised users only**.
   - Under **Functions**, add only `core_course_get_categories` and `core_course_get_courses_by_field`.
   - Under **Authorised users**, add the service user.
6. **Create a token:** Server > Web services > Manage tokens > Create token, for the service user and this service.
   - Set **IP restriction** to your cPanel server's public IP.
   - Put the token in `config.php` as `moodle.token`. Treat it like a password.

### Step 2: Course custom fields (Site administration > Courses > Course custom fields)

Create a category called "Website" and add these fields. Set **Visible to: Everyone** on every field.

| Short name | Type | What to enter |
|---|---|---|
| `slug` | Short text | The course's web address, e.g. `mine-planning-fundamentals`: lowercase letters, numbers and hyphens. **Set once and don't change it**, because it's the course's URL. If empty, the course shortname is used. |
| `card_summary` | Short text | Optional one-line summary for course cards. Otherwise the start of the course summary is used. |
| `duration_label` | Short text | Typical study time, e.g. `Approx. 12 hours` |
| `cpd_hours` | Short text | A number, e.g. `21` |
| `cpd_accredited_by` | Short text | Optional |
| `learning_outcomes` | Text area | One outcome per line or bullet ("What you will learn") |
| `course_content` | Text area | Module headings as lines starting with `## `, with topics on the lines below |
| `audience` | Text area | One audience per line or bullet ("Who should enrol") |
| `overview_pdf_url` | Short text | Optional public `https://` link to a PDF. Links containing `token=` are ignored. |
| `trainer_slugs` | Short text | Comma-separated trainer slugs from the website, e.g. `amara-okafor, grace-mwangi` |
| `featured` | Checkbox | Tick to show the course in "Featured courses" on the home page (the first two are shown) |

**Where the rest comes from:**
- The course title and "About this course" text come from the course's full name and summary.
- "Enrol now" opens the course's Moodle enrolment page, so set up an enrolment method (e.g. self enrolment or payment) on each course.
- Only **visible** courses in **visible** categories are published.
- To keep category web addresses stable, set each category's **Category ID number** to a slug such as `mining-oil-and-gas`. Otherwise the category name is used.
- To publish only some categories, list their ids in `moodle.category_ids`.

### Step 3: Check it

- Open `https://aaemi.com.au/api/v1/catalogue`. You should see your courses.
- In cPanel Terminal, run `php ~/aaemi-api/bin/check-catalogue.php --dry-run`. It lists counts plus any **warnings**, such as duplicate or invalid slugs, or a PDF link that isn't public. Fix those in Moodle.
- If courses are missing, check that the course and its category are visible, and that the service role has `moodle/course:view`.

### Step 4: Switch the website over, and keep it updated

1. **Deploy hook:** in Cloudflare Pages > your project > Settings > Builds > **Deploy hooks**, add a hook for the `main` branch. Put its URL in `config.php` as `cloudflare.deploy_hook_url`. It's a secret, because anyone with it can trigger builds.
2. **Environment variable:** in Pages > Settings > Environment variables (Production), add `CATALOGUE_SOURCE` = `api`. `NEXT_PUBLIC_API_BASE_URL` is already set from Module 2. Then redeploy.
3. **Cron job:** in cPanel > Cron Jobs, add a job that runs every 15 minutes (`*/15 * * * *`):
   ```
   /usr/local/bin/php /home/<user>/aaemi-api/bin/check-catalogue.php >> /home/<user>/aaemi-api/logs/cron.log 2>&1
   ```
   Use the PHP path cPanel shows for your account if it's different. The job only triggers a rebuild when something changed. Builds take a few minutes, so a change in Moodle is live within about 20 minutes.

**Useful options:**
- `--force` rebuilds now even if nothing changed.
- `--dry-run` shows what would happen without doing it.

### Security notes (Module 3)

- The token can call only the two read-only functions, works only for the service user, and can be locked to the server's IP. Rotate it if it's ever exposed.
- `/v1/catalogue` is public and returns only public course information. Internal warnings, which mention Moodle ids, go only to the cron output and log.
- Like `config.php`, the `cache/` folder lives outside `public_html` and contains an `.htaccess` deny file.
