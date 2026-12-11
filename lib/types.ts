/**
 * lib/types.ts
 *
 * Domain types for the AAEMI site.
 * - Content files in content/*.ts are typed against these.
 * - Pages and components receive these types from lib/data only.
 * Records are keyed by slug; slugs must stay stable once published.
 */

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

/** ISO 8601 date or date-time, e.g. "2027-03-14" or "2027-03-14T09:00:00+08:00". */
export type ISODateString = string;

/** URL-safe, lowercase, hyphenated identifier used in routes. */
export type Slug = string;

/** Absolute URL, "#", or a root-relative path ending in "/" (trailingSlash: true). */
export type Url = string;

export interface Image {
  src: Url;
  /** Required. Use "" only for purely decorative images. */
  alt: string;
  width?: number;
  height?: number;
}

export interface Paginated<T> {
  items: T[];
  /** 1-based. */
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

export interface Category {
  slug: Slug;
  name: string;
  description?: string;
  sortOrder: number;
}

/** Category plus a computed count, returned by getCategories(). */
export interface CategoryWithCount extends Category {
  courseCount: number;
}

export interface CourseModule {
  heading: string;
  topics: string[];
}

export interface CpdInfo {
  hours: number;
  accreditedBy?: string;
  badge?: Image;
}

/** Full course record, used on /course/[slug]/. */
export interface Course {
  slug: Slug;
  /** Moodle course id, when the course comes from Moodle. */
  moodleId?: number;
  /** Where "Enrol now" goes: the Moodle enrolment page for Moodle courses; falls back to siteConfig.links.enrolFallback. */
  enrolUrl?: Url;
  /** Shown in the home page "Featured courses" block. */
  featured?: boolean;
  title: string;
  categorySlug: Slug;
  /** Plain text for cards, search and meta description (≤ ~200 chars). */
  summary: string;
  /** "About this course" overview, as paragraphs of plain text. */
  overview: string[];
  /** Typical study time, e.g. "Approx. 12 hours". All courses are online and self-paced. */
  durationLabel?: string;
  cpd?: CpdInfo;
  /** "What you will learn". */
  learningOutcomes: string[];
  /** "Course content" tab. */
  modules: CourseModule[];
  /** "Who should enrol" tab. */
  audience: string[];
  /** "Download course overview" target; falls back to siteConfig when absent. */
  overviewPdfUrl?: Url;
  image?: Image;
  trainerSlugs: Slug[];
}

/**
 * Slim record for the /courses/ catalogue. All of these are shipped to the
 * browser for filtering and search, so keep it small.
 */
export interface CourseSummary {
  slug: Slug;
  title: string;
  summary: string;
  categorySlug: Slug;
  categoryName: string;
  durationLabel?: string;
  featured?: boolean;
}

/* ------------------------------------------------------------------ */
/* People and content                                                  */
/* ------------------------------------------------------------------ */

export interface Trainer {
  slug: Slug;
  name: string;
  organisation: string;
  role?: string;
  photo?: Image;
  linkedInUrl?: Url;
  /** Plain text for cards and meta description. */
  shortBio: string;
  /** Full bio as paragraphs of plain text. */
  bio: string[];
  specialisms?: string[];
  /** Optional override; by default a trainer's courses come from Course.trainerSlugs. */
  courseSlugs?: Slug[];
}

/** Home/training testimonials and course reviews (when courseSlug is set). */
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role?: string;
  company?: string;
  photo?: Image;
  courseSlug?: Slug;
  /** 1–5. */
  rating?: number;
  featured: boolean;
}

export interface NewsArticle {
  slug: Slug;
  title: string;
  publishedAt: ISODateString;
  /** Optional category line in the list. */
  category?: string;
  summary?: string;
  /** Body as paragraphs of plain text. */
  body: string[];
  image?: Image;
  author?: string;
}

/** List item for /news/ (no body). */
export type NewsArticleSummary = Omit<NewsArticle, 'body'>;

export interface Affiliate {
  slug: Slug;
  name: string;
  description: string;
  logo: Image;
  url: Url;
  sortOrder: number;
}

export type DownloadKind = 'catalogue' | 'brochure' | 'other';

export interface Download {
  id: string;
  title: string;
  kind: DownloadKind;
  fileUrl: Url;
  /** e.g. "PDF". */
  fileType: string;
  fileSizeKb?: number;
  sortOrder: number;
}

export interface ClientLogo {
  id: string;
  name: string;
  logo: Image;
  url?: Url;
}

export interface Accreditation {
  id: string;
  name: string;
  description?: string;
  logo?: Image;
}

/* ------------------------------------------------------------------ */
/* Small presentational data                                           */
/* ------------------------------------------------------------------ */

export interface Stat {
  /** Display value, e.g. "1,200+". */
  value: string;
  label: string;
}

export interface NavLink {
  label: string;
  href: Url;
  external?: boolean;
}

export interface SocialLink {
  network: 'linkedin' | 'facebook' | 'x' | 'youtube' | 'instagram';
  url: Url;
}
