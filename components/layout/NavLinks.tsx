'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavLink } from '@/lib/types';

/** Matches the current page and its children, e.g. /courses/ is active on /course/x/. */
function isActive(pathname: string, href: string): boolean {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (href === '/') return path === '/';
  if (href === '/courses/' && path.startsWith('/course/')) return true;
  if (href === '/trainers/' && path.startsWith('/trainer-profile/')) return true;
  if (href === '/news/' && path.startsWith('/news-article/')) return true;
  return path.startsWith(href);
}

interface NavLinksProps {
  links: readonly NavLink[];
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
}

/** Nav list that marks the current page with aria-current. */
export function NavLinks({ links, className = '', linkClassName = '', onNavigate }: NavLinksProps) {
  const pathname = usePathname() ?? '/';
  return (
    <ul className={className}>
      {links.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
              className={`${linkClassName} ${active ? 'underline decoration-sky decoration-[3px] underline-offset-[10px]' : 'hover:underline hover:decoration-border hover:decoration-[3px] hover:underline-offset-[10px]'}`}
            >
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
