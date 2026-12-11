/**
 * lib/data/validate.ts
 * Build-time integrity checks.
 *
 * - Local content (content/*.ts) is checked STRICTLY: a broken reference
 *   fails `next build` with a clear message, because a developer can fix it.
 * - Catalogue data from the API (Moodle) is checked LENIENTLY: bad references
 *   are dropped with a warning, so a typo made in Moodle can't take the site down.
 */
import type { Affiliate, Category, Course, NewsArticle, Testimonial, Trainer } from '@/lib/types';

export interface CatalogueData {
  source: 'local' | 'api';
  categories: Category[];
  courses: Course[];
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}/;

function uniqueSlugs(label: string, items: { slug: string }[], errors: string[]): Set<string> {
  const seen = new Set<string>();
  for (const { slug } of items) {
    if (!SLUG_RE.test(slug)) errors.push(`${label}: invalid slug "${slug}"`);
    if (seen.has(slug)) errors.push(`${label}: duplicate slug "${slug}"`);
    seen.add(slug);
  }
  return seen;
}

function fail(errors: string[]): never {
  throw new Error(`Content validation failed:\n  - ${errors.join('\n  - ')}`);
}

/** Content that always comes from the repo (trainers, news, affiliates). */
export function validateStaticContent(c: { trainers: Trainer[]; news: NewsArticle[]; affiliates: Affiliate[] }): void {
  const errors: string[] = [];
  uniqueSlugs('trainers', c.trainers, errors);
  uniqueSlugs('news', c.news, errors);
  uniqueSlugs('affiliates', c.affiliates, errors);
  for (const n of c.news) {
    if (!DATE_RE.test(n.publishedAt)) errors.push(`news "${n.slug}": invalid publishedAt`);
  }
  if (errors.length) fail(errors);
}

/**
 * Checks references inside the catalogue and against local trainers/testimonials.
 * Returns the catalogue to use: unchanged for local data, cleaned for API data.
 */
export function checkCatalogue(
  data: CatalogueData,
  ctx: { trainers: Trainer[]; testimonials: Testimonial[] },
): CatalogueData {
  const strict = data.source === 'local';
  const problems: string[] = [];

  const categorySlugs = uniqueSlugs('categories', data.categories, problems);
  uniqueSlugs('courses', data.courses, problems);
  const trainerSlugs = new Set(ctx.trainers.map((t) => t.slug));

  const courses = data.courses
    .filter((course) => {
      if (categorySlugs.has(course.categorySlug)) return true;
      problems.push(`course "${course.slug}": unknown category "${course.categorySlug}"`);
      return false;
    })
    .map((course) => {
      const known = course.trainerSlugs.filter((t) => trainerSlugs.has(t));
      for (const t of course.trainerSlugs) {
        if (!trainerSlugs.has(t)) problems.push(`course "${course.slug}": unknown trainer "${t}"`);
      }
      return known.length === course.trainerSlugs.length ? course : { ...course, trainerSlugs: known };
    });
  const courseSlugs = new Set(courses.map((c) => c.slug));

  for (const t of ctx.trainers) {
    for (const slug of t.courseSlugs ?? []) {
      if (!courseSlugs.has(slug)) problems.push(`trainer "${t.slug}": unknown course "${slug}"`);
    }
  }
  if (strict) {
    // With API data, local reviews may point at courses that don't exist in Moodle yet; they're simply not shown.
    for (const t of ctx.testimonials) {
      if (t.courseSlug && !courseSlugs.has(t.courseSlug)) problems.push(`testimonial "${t.id}": unknown course "${t.courseSlug}"`);
    }
  }

  if (strict) {
    if (problems.length) fail(problems);
    return data;
  }

  if (problems.length) {
    console.warn(`[catalogue] ${problems.length} issue(s) in catalogue data were skipped:\n  - ${problems.join('\n  - ')}`);
  }
  if (!courses.length) {
    throw new Error('The catalogue API returned no usable courses. The build was stopped so the live site keeps its last good version.');
  }
  return { ...data, courses };
}
