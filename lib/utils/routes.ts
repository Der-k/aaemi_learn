/**
 * lib/utils/routes.ts
 * URL builders. Every internal URL ends in "/" to match trailingSlash: true.
 */

export const routes = {
  home: '/',
  about: '/about/',
  trainers: '/trainers/',
  trainer: (slug: string) => `/trainer-profile/${slug}/`,
  training: '/training/',
  courses: '/courses/',
  course: (slug: string) => `/course/${slug}/`,
  news: '/news/',
  newsPage: (page: number) => (page <= 1 ? '/news/' : `/news/page/${page}/`),
  newsArticle: (slug: string) => `/news-article/${slug}/`,
  affiliates: '/affiliates/',
  contact: '/contact/',
  privacy: '/privacy/',
  terms: '/terms/',
} as const;

/** Catalogue URL with optional filters, e.g. coursesFiltered({ category: 'finance' }). */
export function coursesFiltered(filters: { category?: string; q?: string }): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.q) params.set('q', filters.q);
  const qs = params.toString();
  return qs ? `${routes.courses}?${qs}` : routes.courses;
}
