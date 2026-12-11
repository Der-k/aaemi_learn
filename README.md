# AAEMI website

- **Module 1:** the static site.
- **Module 2:** working contact and newsletter forms, backed by the PHP API in `php-api/` (see `php-api/README.md`).
- **Module 3:** the course catalogue comes from Moodle at build time (`CATALOGUE_SOURCE=api`), and the site rebuilds automatically when courses change. All courses are online and self-paced. Setup is in `php-api/README.md` under "Module 3".

Public training website for AAEMI. It's built with Next.js (App Router), TypeScript and Tailwind CSS v4, and exported as a **fully static site** for Cloudflare.

All content is **placeholder** and lives in `content/`. A "Sample content" ribbon shows on every page until you turn it off.

## Requirements

- Node.js 20.9 or newer (22 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

## Build

```bash
npm run build        # writes the static site to out/
npm run preview      # serves out/ at http://localhost:3000 to check the real build
npm run lint         # ESLint, including the rule that blocks direct content imports
npm run typecheck
```

A successful build prints every route. The `out/` folder holds one `index.html` per route (for example `out/course/<slug>/index.html`), plus `out/404.html`.

## Cloudflare Pages settings

| Setting | Value |
|---|---|
| Framework preset | None (or Next.js (Static HTML Export)) |
| Build command | `npm run build` (runs `next build`) |
| Build output directory | `out` |
| Environment variables | `NODE_VERSION` = `22`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `CATALOGUE_SOURCE` (`local` or `api`) |

Both `NEXT_PUBLIC_` values are public (see `.env.example`). They're built into the site, so redeploy after changing them. If `NEXT_PUBLIC_API_BASE_URL` is empty, the forms run in **demo mode** and nothing is sent.

Cloudflare serves `out/404.html` for unknown URLs automatically. `public/_headers` adds security headers, including a Content Security Policy. If the API isn't at `https://aaemi.com.au`, update `connect-src` in that file.

To publish content changes, edit the files in `content/`, commit and push. Cloudflare rebuilds the site on every push.

## Project structure

```
app/            routes (one folder per URL); static pages only
components/
  layout/       Header, MobileMenu*, NavLinks*, Footer, SkipLink, Logo, PlaceholderRibbon
  blocks/       NewsletterSignup*, DownloadsBlock, CustomisedTrainingCallout, StatsRow,
                TestimonialCard, CourseCard, TrainerCard, LogoStrip, IconPoints, MediaSplit, VideoBlock, ...
  courses/      CourseCatalogue*, CourseTabs*
  forms/        ContactForm*, NewsletterLinkAction*, Turnstile*, Honeypot, Field
  news/         NewsListingPage
  ui/           Button, Section, PageHeader, Pagination, Icon
content/        PLACEHOLDER data files (.ts); only lib/data may import these
lib/
  types.ts      domain types
  site-config.ts  site name, nav, contact details, PLACEHOLDER links, page sizes
  data/         the data layer (getCourses(), getCourse(slug), getTrainers(), ...)
    catalogue/  catalogue source: local.ts (content files) or api.ts (Moodle via the API, zod-validated)
  api/          forms API client (browser only): submitEnquiry(), subscribeNewsletter(), ...
  utils/        routes, dates (DD.MM.YYYY, for news), catalogue filtering, form validation
public/         placeholder images and PDFs; _headers for Cloudflare
php-api/        PHP forms API for cPanel (deployed separately; not part of the static build)
```

`*` marks a client component. Everything else renders to static HTML with no JavaScript.

## Design

The look is built from the AAEMI logo (`public/images/brand/`). All colours and the font live in the `@theme` block in `app/globals.css`, so changing them there updates the whole site.

**Colours** (all taken from the logo):

| Token | Hex | Used for |
|---|---|---|
| `indigo` | `#262262` | Headings, main buttons, dark sections |
| `indigo-deep` | `#1B1947` | Footer |
| `ocean` | `#0F75BC` | Focus ring, active tab, icons |
| `link` / `accent` | `#0C6AAB` | Links and small labels: a slightly deeper ocean, so it passes contrast on the pale background |
| `sky` | `#25AAE1` | Decoration only on white (fails text contrast there); fine on indigo |
| `sky-light` | `#40C8F4` | Decoration on white; buttons and links on indigo |
| `surface-muted` | `#EEF6FB` | Pale blue section background |

**Font:** Archivo (variable width and weight), self-hosted from npm (`@fontsource-variable/archivo`), so builds don't fetch anything from Google. Headings are set slightly wide and heavy, echoing the logo's broad capitals.

**Signature element:** the logo's rising steps:
- They appear on the home page as the learning path (Enrol → Learn → Practise → Certify, `components/blocks/LearningPath.tsx`), the only animation on the site, which is turned off for people who prefer reduced motion.
- A small version, the "stepped rule", sits under page titles and in the footer.

**Logos:** the header uses the full-colour logo; the footer uses a white version generated from it. If AAEMI has an official SVG or a white logo file, replace the two PNGs in `public/images/brand/`.

## Where the course catalogue comes from

| `CATALOGUE_SOURCE` | Categories and courses |
|---|---|
| `local` (default) | `content/categories.ts`, `courses.ts` |
| `api` | `GET {NEXT_PUBLIC_API_BASE_URL}/v1/catalogue`, i.e. Moodle. Override the address with `CATALOGUE_API_URL`. |

**With `api`:**
- The response is checked against the v1 contract at build time.
- Small data problems are skipped with a warning in the build log. For example, a course lists a trainer slug that doesn't exist on the website.
- A missing, broken or empty catalogue **stops the build**, so the live site keeps its last good version.
- "Enrol now" goes to the course's Moodle enrolment page.
- Login goes to Moodle's login page (`siteConfig.moodle.url` in `lib/site-config.ts`).

## Editing content

| What | Where |
|---|---|
| Courses and categories | Moodle when `CATALOGUE_SOURCE=api`; otherwise `content/courses.ts`, `categories.ts` |
| Trainers, news, testimonials | `content/trainers.ts`, `news.ts`, `testimonials.ts` |
| Affiliates, client logos, accreditations | `content/affiliates.ts`, `client-logos.ts`, `accreditations.ts` |
| Downloads (course catalogue, brochure) | `content/downloads.ts` plus files in `public/downloads/` |
| Stats | `content/stats.ts` |
| Moodle address, fallback Enrol link, contact details, menus | `lib/site-config.ts` |
| Colours, font, radius | the `@theme` block in `app/globals.css` (see Design) |
| Sample-content ribbon | `showPlaceholderRibbon` in `lib/site-config.ts` |

The build validates content and stops with a clear error if something is broken. For example, a course pointing at a category that doesn't exist fails the build, as do duplicate slugs.

Slugs become URLs, so don't change a slug after launch.

## Before launch checklist

- [ ] Replace all content in `content/` and every image or PDF in `public/`.
- [ ] Replace placeholder page copy in `app/**/page.tsx` (search the code for "Placeholder").
- [ ] Check `siteConfig.moodle.url`, and follow Module 3 setup so courses come from Moodle (`CATALOGUE_SOURCE=api`).
- [ ] Set `siteConfig.url` to the real domain.
- [ ] Set `showPlaceholderRibbon: false`. This also removes the `noindex` tag.
- [ ] Swap in official logo files (SVG preferred) in `public/images/brand/` if AAEMI has them.
- [ ] Replace the privacy and terms text with approved wording.
- [ ] Deploy `php-api/` and set the two `NEXT_PUBLIC_` variables in Cloudflare (see below).

## Swapping the content source later (e.g. an API)

Pages and components never read `content/` directly. They only call functions in `lib/data/index.ts`, and ESLint enforces this.

To change the source:

1. Rewrite the bodies of the functions in `lib/data/index.ts` to fetch from the new source at **build time**. Keep the same names and return types from `lib/types.ts`. The functions are already `async`.
2. If the source returns a different shape, add mapping functions inside `lib/data/` to convert it to the `lib/types.ts` types.
3. Run `npm run build`. No page or component should need to change.

Keep any API tokens on the server that provides the data. A static site can't hide secrets: anything read in a client component, or exposed through a `NEXT_PUBLIC_` variable, is visible to every visitor.

## Forms (Module 2)

The contact form and the newsletter signup post to the PHP API in `php-api/`, which runs on cPanel. `php-api/README.md` covers deployment, endpoints and security.

**How the forms work:**
- The browser validates first, using the same rules as the server. The server validates again.
- Cloudflare Turnstile protects both forms. On the newsletter block, the Turnstile script loads only once a visitor starts using the form, so ordinary page views stay free of third-party scripts.
- Each form has a hidden honeypot field for bots.
- The newsletter uses **double opt-in**. The confirmation email links to `/newsletter/confirm/?token=…`, and the subscription is confirmed only when the visitor presses the button there. Unsubscribe links work the same way through `/newsletter/unsubscribe/?token=…`.
- When the API base URL isn't set, the forms run in demo mode and say so after submitting.

**Connecting the site:**
1. Deploy `php-api/` (see its README).
2. In Cloudflare Pages, set `NEXT_PUBLIC_API_BASE_URL=https://aaemi.com.au/api` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key>`.
3. Add the site's exact address to `allowed_origins` in the API's `config.php`.
4. Redeploy the site.

## Static-export rules (don't break these)

`next.config.ts` uses `output: 'export'`, `images.unoptimized` and `trailingSlash`. These won't work and must not be added:

- route handlers (`app/api`)
- middleware or proxy
- server actions
- ISR / `revalidate`
- rewrites, redirects or headers in `next.config`
- reading cookies or headers on the server

Every dynamic route must export `generateStaticParams` and `dynamicParams = false`. Internal links must end in `/`.
