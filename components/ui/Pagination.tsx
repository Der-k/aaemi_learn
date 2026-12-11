import Link from 'next/link';

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Builds the URL for a page number, e.g. routes.newsPage. */
  hrefFor: (page: number) => string;
  label?: string;
}

/** Static, link-based pagination (no JavaScript). */
export function Pagination({ page, totalPages, hrefFor, label = 'Pagination' }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const item = 'inline-flex min-w-10 items-center justify-center rounded border border-border px-3 py-2 text-sm font-semibold';

  return (
    <nav aria-label={label} className="mt-10">
      <ul className="flex flex-wrap items-center gap-2">
        {page > 1 && (
          <li>
            <Link className={`${item} hover:bg-surface-muted`} href={hrefFor(page - 1)} rel="prev">
              Previous
            </Link>
          </li>
        )}
        {pages.map((p) => (
          <li key={p}>
            {p === page ? (
              <span aria-current="page" className={`${item} border-primary bg-primary text-on-primary`}>
                <span className="sr-only">Page </span>
                {p}
              </span>
            ) : (
              <Link className={`${item} hover:bg-surface-muted`} href={hrefFor(p)}>
                <span className="sr-only">Page </span>
                {p}
              </Link>
            )}
          </li>
        ))}
        {page < totalPages && (
          <li>
            <Link className={`${item} hover:bg-surface-muted`} href={hrefFor(page + 1)} rel="next">
              Next
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
