'use client';

import { useEffect, useId, useMemo, useRef, useSyncExternalStore, type FormEvent } from 'react';
import { CourseCard } from '@/components/blocks/CourseCard';
import { Icon } from '@/components/ui/Icon';
import type { CourseSummary } from '@/lib/types';
import {
  filterCourses,
  filtersFromSearch,
  paginate,
  searchFromFilters,
  type CatalogueFilters,
} from '@/lib/utils/catalogue';

/** Show the study-time line on catalogue cards. */
const SHOW_CARD_DURATION = false;

/* The URL query string is the single source of truth for filter state. */
const URL_EVENT = 'aaemi:catalogue-url';
function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_EVENT, callback);
  };
}
const getSearch = () => window.location.search;
/** During static rendering there is no URL, so the HTML shows page 1, unfiltered. */
const getServerSearch = () => '';

interface Option {
  slug: string;
  name: string;
}

interface CourseCatalogueProps {
  courses: CourseSummary[];
  categories: Option[];
  pageSize: number;
}

/**
 * Course catalogue: Course type filter, keyword search, Clear and
 * pagination over the build-time index. Filters live in the URL, e.g.
 * /courses/?category=finance&q=budget&page=2
 */
export function CourseCatalogue({ courses, categories, pageSize }: CourseCatalogueProps) {
  const id = useId();
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const filters = useMemo(() => filtersFromSearch(search), [search]);
  const filtered = useMemo(() => filterCourses(courses, filters), [courses, filters]);
  const result = paginate(filtered, filters.page, pageSize);

  const searchRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  // Header "Search courses" links to /courses/#search: focus the keyword box.
  useEffect(() => {
    if (window.location.hash === '#search') searchRef.current?.focus();
  }, []);

  function update(next: Partial<CatalogueFilters>, mode: 'push' | 'replace' = 'replace') {
    const merged: CatalogueFilters = { ...filters, ...next, page: next.page ?? 1 };
    const url = `${window.location.pathname}${searchFromFilters(merged)}`;
    window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', url);
    window.dispatchEvent(new Event(URL_EVENT));
  }

  function goToPage(page: number) {
    update({ page }, 'push');
    requestAnimationFrame(() => {
      resultsHeadingRef.current?.focus();
      resultsHeadingRef.current?.scrollIntoView({ block: 'start' });
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // With JavaScript, filtering is instant; without it, the GET form still reloads with the query.
    e.preventDefault();
    resultsHeadingRef.current?.focus();
  }

  const hasFilters = Boolean(filters.category || filters.q.trim());
  const first = result.totalItems ? (result.page - 1) * pageSize + 1 : 0;
  const last = Math.min(result.page * pageSize, result.totalItems);
  const selectCls = 'field-input';

  return (
    <div>
      <form
        role="search"
        aria-label="Filter courses"
        action="/courses/"
        method="get"
        onSubmit={onSubmit}
        className="grid gap-4 rounded-[var(--radius-card)] border border-border bg-surface-muted p-5 md:grid-cols-[1fr_1.4fr_auto] md:items-end"
      >
        <div>
          <label htmlFor={`${id}-category`} className="mb-1 block text-sm font-semibold">
            Course type
          </label>
          <select
            id={`${id}-category`}
            name="category"
            value={filters.category}
            onChange={(e) => update({ category: e.target.value })}
            className={selectCls}
          >
            <option value="">All course types</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="search" className="mb-1 block text-sm font-semibold">
            Keyword
          </label>
          <input
            ref={searchRef}
            id="search"
            type="search"
            name="q"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="e.g. budgeting, safety, ports"
            autoComplete="off"
            className={selectCls}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 font-semibold text-on-primary hover:bg-primary-hover"
          >
            <Icon name="search" className="h-4 w-4" /> Search
          </button>
          <button
            type="button"
            onClick={() => update({ category: '', q: '' })}
            disabled={!hasFilters}
            className="rounded border-2 border-primary px-4 py-2 font-semibold text-primary hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 ref={resultsHeadingRef} tabIndex={-1} className="scroll-mt-6 text-2xl">
          {hasFilters ? 'Matching courses' : 'All courses'}
        </h2>
        <p aria-live="polite" className="text-sm text-muted">
          {result.totalItems
            ? `Showing ${first}–${last} of ${result.totalItems} course${result.totalItems === 1 ? '' : 's'}`
            : 'No courses found'}
        </p>
      </div>

      {result.items.length ? (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((c) => (
            <li key={c.slug}>
              <CourseCard course={c} showDuration={SHOW_CARD_DURATION} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-[var(--radius-card)] border border-border p-8 text-center">
          <p className="font-semibold">No courses match your filters.</p>
          <p className="mt-1 text-muted">Try a different course type or keyword.</p>
          <button
            type="button"
            onClick={() => update({ category: '', q: '' })}
            className="mt-4 font-semibold underline underline-offset-4"
          >
            Clear all filters
          </button>
        </div>
      )}

      {result.totalPages > 1 && (
        <nav aria-label="Course pages" className="mt-10">
          <ul className="flex flex-wrap items-center gap-2">
            <li>
              <button
                type="button"
                onClick={() => goToPage(result.page - 1)}
                disabled={result.page === 1}
                className="rounded border border-border px-3 py-2 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50"
              >
                Previous
              </button>
            </li>
            {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-current={p === result.page ? 'page' : undefined}
                  className={`min-w-10 rounded border px-3 py-2 text-sm font-semibold ${
                    p === result.page ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-surface-muted'
                  }`}
                >
                  <span className="sr-only">Page </span>
                  {p}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => goToPage(result.page + 1)}
                disabled={result.page === result.totalPages}
                className="rounded border border-border px-3 py-2 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50"
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
