/**
 * lib/data/index.ts
 *
 * THE data layer. Pages and components get content ONLY through these functions.
 *
 * - Catalogue (categories, courses) comes from lib/data/catalogue: local
 *   placeholder files by default, or Moodle via the AAEMI API at build time
 *   when CATALOGUE_SOURCE=api. All courses are online and self-paced.
 * - Everything else (trainers, news, testimonials, affiliates, downloads, logos,
 *   stats) still comes from content/*.ts.
 * Every function is async, so changing a source never changes a page.
 */
import { accreditations } from '@/content/accreditations';
import { affiliates } from '@/content/affiliates';
import { clientLogos } from '@/content/client-logos';
import { downloads } from '@/content/downloads';
import { news } from '@/content/news';
import { stats, testimonialHeadline } from '@/content/stats';
import { testimonials } from '@/content/testimonials';
import { trainers } from '@/content/trainers';
import { siteConfig } from '@/lib/site-config';
import type {
  Accreditation,
  Affiliate,
  CategoryWithCount,
  ClientLogo,
  Course,
  CourseSummary,
  Download,
  DownloadKind,
  NewsArticle,
  NewsArticleSummary,
  Paginated,
  Stat,
  Testimonial,
  Trainer,
} from '@/lib/types';
import { loadCatalogue } from './catalogue';
import { checkCatalogue, validateStaticContent, type CatalogueData } from './validate';

validateStaticContent({ trainers, news, affiliates });

let catalogue: Promise<CatalogueData> | null = null;
/** Loaded and checked once per build process. */
function getCatalogue(): Promise<CatalogueData> {
  catalogue ??= loadCatalogue().then((data) => checkCatalogue(data, { trainers, testimonials }));
  return catalogue;
}

const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name);

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

export async function getCategories(): Promise<CategoryWithCount[]> {
  const { categories, courses } = await getCatalogue();
  return [...categories]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => ({ ...c, courseCount: courses.filter((x) => x.categorySlug === c.slug).length }));
}

function toSummary(data: CatalogueData, course: Course): CourseSummary {
  const category = data.categories.find((c) => c.slug === course.categorySlug)!;
  return {
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    categorySlug: course.categorySlug,
    categoryName: category.name,
    durationLabel: course.durationLabel,
    featured: course.featured,
  };
}

/** Slim catalogue index, sorted by category order then title. */
export async function getCourses(): Promise<CourseSummary[]> {
  const data = await getCatalogue();
  const order = new Map(data.categories.map((c) => [c.slug, c.sortOrder]));
  return data.courses
    .map((c) => toSummary(data, c))
    .sort(
      (a, b) =>
        (order.get(a.categorySlug) ?? 0) - (order.get(b.categorySlug) ?? 0) || a.title.localeCompare(b.title),
    );
}

/** Home page "Featured courses": courses marked featured first, then the rest of the catalogue in order. */
export async function getFeaturedCourses(limit: number): Promise<CourseSummary[]> {
  const all = await getCourses();
  return [...all.filter((c) => c.featured), ...all.filter((c) => !c.featured)].slice(0, limit);
}

/** Full course. enrolUrl is set (Moodle enrolment page) when the course came from Moodle. */
export async function getCourse(slug: string): Promise<Course | undefined> {
  return (await getCatalogue()).courses.find((c) => c.slug === slug);
}

export async function getCourseSlugs(): Promise<string[]> {
  return (await getCatalogue()).courses.map((c) => c.slug);
}

export async function getCourseSummaries(slugs: string[]): Promise<CourseSummary[]> {
  const data = await getCatalogue();
  return data.courses.filter((c) => slugs.includes(c.slug)).map((c) => toSummary(data, c));
}

/* ------------------------------------------------------------------ */
/* Trainers                                                            */
/* ------------------------------------------------------------------ */

export async function getTrainers(): Promise<Trainer[]> {
  return [...trainers];
}

export async function getTrainer(slug: string): Promise<Trainer | undefined> {
  return trainers.find((t) => t.slug === slug);
}

export async function getTrainerSlugs(): Promise<string[]> {
  return trainers.map((t) => t.slug);
}

export async function getTrainersBySlugs(slugs: string[]): Promise<Trainer[]> {
  return slugs.map((s) => trainers.find((t) => t.slug === s)).filter((t): t is Trainer => Boolean(t));
}

/** Courses taught by a trainer (Trainer.courseSlugs override, else Course.trainerSlugs). */
export async function getCoursesForTrainer(slug: string): Promise<CourseSummary[]> {
  const data = await getCatalogue();
  const trainer = trainers.find((t) => t.slug === slug);
  const list = trainer?.courseSlugs?.length
    ? data.courses.filter((c) => trainer.courseSlugs!.includes(c.slug))
    : data.courses.filter((c) => c.trainerSlugs.includes(slug));
  return list.map((c) => toSummary(data, c));
}

/* ------------------------------------------------------------------ */
/* News                                                                */
/* ------------------------------------------------------------------ */

const newestFirst = () => [...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export async function getNewsPageCount(): Promise<number> {
  return Math.max(1, Math.ceil(news.length / siteConfig.pagination.newsPerPage));
}

export async function getNewsPage(page: number): Promise<Paginated<NewsArticleSummary>> {
  const pageSize = siteConfig.pagination.newsPerPage;
  const all = newestFirst();
  const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const items: NewsArticleSummary[] = all.slice((current - 1) * pageSize, current * pageSize).map((n) => ({
    slug: n.slug,
    title: n.title,
    publishedAt: n.publishedAt,
    category: n.category,
    summary: n.summary,
    image: n.image,
    author: n.author,
  }));
  return { items, page: current, pageSize, totalItems: all.length, totalPages };
}

export async function getNewsArticle(slug: string): Promise<NewsArticle | undefined> {
  return news.find((n) => n.slug === slug);
}

export async function getNewsSlugs(): Promise<string[]> {
  return news.map((n) => n.slug);
}

/* ------------------------------------------------------------------ */
/* Other content                                                       */
/* ------------------------------------------------------------------ */

export async function getTestimonials(opts: { featured?: boolean; courseSlug?: string } = {}): Promise<Testimonial[]> {
  return testimonials.filter(
    (t) =>
      (opts.featured === undefined || t.featured === opts.featured) &&
      (opts.courseSlug === undefined || t.courseSlug === opts.courseSlug),
  );
}

export async function getAffiliates(): Promise<Affiliate[]> {
  return [...affiliates].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getDownloads(kind?: DownloadKind): Promise<Download[]> {
  return downloads.filter((d) => !kind || d.kind === kind).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  return [...clientLogos].sort(byName);
}

export async function getAccreditations(): Promise<Accreditation[]> {
  return [...accreditations];
}

export async function getStats(): Promise<Stat[]> {
  return [...stats];
}

export async function getTestimonialHeadline(): Promise<Stat> {
  return testimonialHeadline;
}
