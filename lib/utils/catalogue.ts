/**
 * lib/utils/catalogue.ts
 * Pure filtering/pagination logic for the course catalogue.
 * Used by the client CourseCatalogue component; no React here so it is easy to test.
 */
import type { CourseSummary } from '@/lib/types';

export interface CatalogueFilters {
  category: string; // '' = any
  q: string; // '' = no keyword
  page: number; // 1-based
}

export const emptyFilters: CatalogueFilters = { category: '', q: '', page: 1 };

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterCourses(courses: CourseSummary[], f: CatalogueFilters): CourseSummary[] {
  const terms = normalise(f.q).split(' ').filter(Boolean);
  return courses.filter((c) => {
    if (f.category && c.categorySlug !== f.category) return false;
    if (terms.length) {
      const haystack = normalise(`${c.title} ${c.summary} ${c.categoryName}`);
      if (!terms.every((t) => haystack.includes(t))) return false;
    }
    return true;
  });
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageSize,
    totalItems: items.length,
    totalPages,
  };
}

/** Reads filters from a query string such as "?category=finance&page=2". */
export function filtersFromSearch(search: string): CatalogueFilters {
  const p = new URLSearchParams(search);
  const page = Number.parseInt(p.get('page') ?? '1', 10);
  return {
    category: p.get('category') ?? '',
    q: p.get('q') ?? '',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Builds a query string from filters, omitting empty values and page 1. */
export function searchFromFilters(f: CatalogueFilters): string {
  const p = new URLSearchParams();
  if (f.category) p.set('category', f.category);
  // Keep q untrimmed so a user can type spaces between words.
  if (f.q.trim()) p.set('q', f.q);
  if (f.page > 1) p.set('page', String(f.page));
  const qs = p.toString();
  return qs ? `?${qs}` : '';
}
