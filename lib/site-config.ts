/**
 * lib/site-config.ts
 *
 * Single place for site-wide settings, navigation and PLACEHOLDER links.
 * Moodle and enrolment links are set in `moodle` and `links`.
 */
import type { NavLink, SocialLink } from '@/lib/types';

/** Public Moodle address (not a secret). */
const MOODLE_URL = 'https://aaemi.com.au/moodle';

export const siteConfig = {
  name: 'AAEMI',
  /** PLACEHOLDER: used for metadata only. Change to the real domain before launch. */
  url: 'https://www.example.com',
  tagline: 'Online professional training for industry (placeholder tagline)',
  description:
    'PLACEHOLDER description: AAEMI delivers practical, industry-focused online courses you can take at your own pace.',

  /**
   * Forms API (php-api/ on cPanel). Both values are PUBLIC and baked in at build time.
   * Leave NEXT_PUBLIC_API_BASE_URL empty to run the forms in demo mode (nothing is sent).
   * Never put a secret in a NEXT_PUBLIC_ variable.
   */
  api: {
    baseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, ''),
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '',
  },

  /** Shows the "Sample content" ribbon on every page. Set to false before launch. */
  showPlaceholderRibbon: true,

  moodle: {
    url: MOODLE_URL,
  },

  links: {
    login: `${MOODLE_URL}/login/index.php`,
    /** "Enrol now" fallback for courses that aren't from Moodle (e.g. local placeholder content). */
    enrolFallback: '/contact/',
    enquire: '/contact/',
    /** Fallback for "Download course overview" when a course has no PDF of its own. */
    courseOverviewFallback: '/downloads/course-overview-placeholder.pdf',
  },

  /** Catalogue and listing sizes. */
  pagination: {
    coursesPerPage: 12,
    newsPerPage: 5,
  },

  nav: {
    primary: [
      { label: 'About', href: '/about/' },
      { label: 'Trainers', href: '/trainers/' },
      { label: 'Training', href: '/training/' },
      { label: 'Browse Courses', href: '/courses/' },
    ] satisfies NavLink[],
    secondary: [
      { label: 'News', href: '/news/' },
      { label: 'Affiliates', href: '/affiliates/' },
      { label: 'Contact', href: '/contact/' },
    ] satisfies NavLink[],
  },

  footer: {
    training: [
      { label: 'Browse courses', href: '/courses/' },
      { label: 'Our training', href: '/training/' },
      { label: 'Team enrolments', href: '/training/#teams' },
    ] satisfies NavLink[],
    about: [
      { label: 'About us', href: '/about/' },
      { label: 'Our trainers', href: '/trainers/' },
      { label: 'Affiliates', href: '/affiliates/' },
      { label: 'News', href: '/news/' },
    ] satisfies NavLink[],
  },

  /** PLACEHOLDER social profiles. */
  social: [
    { network: 'linkedin', url: 'https://www.linkedin.com/' },
    { network: 'facebook', url: 'https://www.facebook.com/' },
    { network: 'youtube', url: 'https://www.youtube.com/' },
  ] satisfies SocialLink[],

  /** PLACEHOLDER contact details (fictional; 5550 numbers are reserved for fiction in Australia). */
  contact: {
    organisation: 'AAEMI (placeholder)',
    addressLines: ['Level 1, 100 Example Street', 'Perth WA 6000', 'Australia'],
    phone: '+61 8 5550 0123',
    email: 'training@example.com',
    timeZoneNote:
      'Our team works across several time zones, so replies to enquiries can take up to one business day.',
  },
} as const;

export type SiteConfig = typeof siteConfig;
