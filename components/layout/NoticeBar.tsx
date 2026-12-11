import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';
import { coursesFiltered } from '@/lib/utils/routes';

/** Live online training notice, linking to the catalogue filtered to online. */
export function NoticeBar() {
  return (
    <div className="bg-surface-dark text-on-primary">
      <p className="container-page flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-sm">
        <span>{siteConfig.noticeBar.text}</span>
        <Link
          href={coursesFiltered({ location: 'online' })}
          className="font-semibold underline underline-offset-4 hover:decoration-2"
        >
          {siteConfig.noticeBar.linkLabel}
        </Link>
      </p>
    </div>
  );
}
