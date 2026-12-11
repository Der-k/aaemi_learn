import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NewsListingPage } from '@/components/news/NewsListingPage';
import { getNewsPageCount } from '@/lib/data';
import { routes } from '@/lib/utils/routes';

type Params = { page: string };

export const dynamicParams = false;

/**
 * Pages 2..N. Page 1 lives at /news/.
 * Static export fails on an empty params list, so if there is only one page
 * we still emit /news/page/1/ with a canonical link back to /news/.
 */
export async function generateStaticParams(): Promise<Params[]> {
  const count = await getNewsPageCount();
  if (count < 2) return [{ page: '1' }];
  return Array.from({ length: count - 1 }, (_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const page = Number((await params).page);
  return {
    title: `News – page ${page}`,
    alternates: page === 1 ? { canonical: routes.news } : undefined,
  };
}

export default async function NewsPaginatedPage({ params }: { params: Promise<Params> }) {
  const page = Number((await params).page);
  if (!Number.isInteger(page) || page < 1) notFound();
  return <NewsListingPage page={page} />;
}
