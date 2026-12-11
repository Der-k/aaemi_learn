import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { siteConfig } from '@/lib/site-config';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';
import { SocialLinks } from './SocialLinks';

const SEARCH_HREF = '/courses/#search';

/** Site header: utility row (search, login, social) + logo and menus. No dropdowns. */
export function Header() {
  const { primary, secondary } = siteConfig.nav;

  return (
    <header className="relative border-b border-border bg-surface">
      {/* Utility row (desktop) */}
      <div className="hidden bg-indigo text-white lg:block">
        <div className="container-page flex items-center justify-end gap-6 py-1.5 text-sm">
          <Link href={SEARCH_HREF} className="inline-flex items-center gap-1.5 text-white/85 hover:text-white hover:underline">
            <Icon name="search" className="h-4 w-4" /> Search courses
          </Link>
          <a
            href={siteConfig.links.login}
            className="inline-flex items-center gap-1.5 font-semibold text-sky-light hover:text-white hover:underline"
          >
            <Icon name="user" className="h-4 w-4" /> Log in to my learning
          </a>
          <SocialLinks inverse />
        </div>
      </div>

      {/* Main row */}
      <div className="container-page flex items-center justify-between gap-6 py-4">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          <NavLinks
            links={primary}
            className="flex items-center gap-7"
            linkClassName="font-semibold text-indigo [font-stretch:105%]"
          />
          <NavLinks
            links={secondary}
            className="flex items-center gap-5 border-l border-border pl-7 text-[0.95rem]"
            linkClassName="text-muted hover:text-indigo"
          />
        </nav>

        <MobileMenu primary={primary} secondary={secondary} loginHref={siteConfig.links.login} searchHref={SEARCH_HREF} />
      </div>
    </header>
  );
}
