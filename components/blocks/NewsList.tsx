import Link from 'next/link';
import type { NewsArticleSummary } from '@/lib/types';
import { formatDate } from '@/lib/utils/date';
import { routes } from '@/lib/utils/routes';

/** News list: title, DD.MM.YYYY date, optional category line and summary. */
export function NewsList({ items }: { items: NewsArticleSummary[] }) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {items.map((n) => (
        <li key={n.slug}>
          <article className="py-6">
            <h2 className="text-xl font-semibold">
              <Link href={routes.newsArticle(n.slug)} className="hover:underline">
                {n.title}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted">
              <time dateTime={n.publishedAt}>{formatDate(n.publishedAt)}</time>
            </p>
            {n.category && <p className="mt-1 text-sm font-semibold text-accent">{n.category}</p>}
            {n.summary && <p className="mt-2 max-w-3xl">{n.summary}</p>}
          </article>
        </li>
      ))}
    </ol>
  );
}
