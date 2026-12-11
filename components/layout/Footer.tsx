import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';
import { routes } from '@/lib/utils/routes';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';

function Column({ id, title, links }: { id: string; title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="mb-4 text-base">
        {title}
      </h2>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/80 hover:text-white hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Three link columns + legal row, on the logo's deep indigo. */
export function Footer() {
  const { contact } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-indigo-deep text-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Logo inverse className="h-11 w-auto" />
          <p className="mt-5 max-w-xs text-sm text-white/80">{siteConfig.tagline}</p>
          <div aria-hidden="true" className="stepped-rule mt-6">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <Column id="footer-training" title="Training" links={siteConfig.footer.training} />
        <Column id="footer-about" title="About" links={siteConfig.footer.about} />

        <div>
          <h2 className="mb-4 text-base">Get in touch</h2>
          <address className="space-y-1.5 text-sm not-italic text-white/80">
            {contact.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="block pt-2 hover:text-white hover:underline">
              {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`} className="block hover:text-white hover:underline">
              {contact.email}
            </a>
          </address>
          <Link href={routes.contact} className="link mt-4 inline-block font-semibold">
            Contact us
          </Link>
          <SocialLinks inverse className="mt-4" />
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Legal">
            <li>
              <Link href={routes.privacy} className="hover:text-white hover:underline">
                Privacy
              </Link>
            </li>
            <li>
              <Link href={routes.terms} className="hover:text-white hover:underline">
                Terms
              </Link>
            </li>
            <li>
              {/* PLACEHOLDER: opens a consent manager once analytics/cookies are added. */}
              <Link href={`${routes.privacy}#cookies`} className="hover:text-white hover:underline">
                Cookie settings
              </Link>
            </li>
          </ul>
          <p>
            © {year} Australia Africa Energy &amp; Mineral Institute (AAEMI)
          </p>
        </div>
      </div>
    </footer>
  );
}
