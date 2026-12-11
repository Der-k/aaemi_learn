import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'inverse' | 'outlineInverse' | 'text';

const base =
  'inline-flex items-center justify-center gap-2 rounded font-semibold no-underline transition-colors duration-150 [font-stretch:104%]';
const sizes = 'px-5 py-3 text-[0.95rem] sm:text-base';

const variants: Record<Variant, string> = {
  /** Indigo: the main action on light backgrounds. */
  primary: `${base} ${sizes} bg-primary text-on-primary hover:bg-primary-hover`,
  secondary: `${base} ${sizes} border-2 border-primary text-primary hover:bg-surface-muted`,
  /** Light-sky on indigo backgrounds (7.2:1 contrast). */
  inverse: `${base} ${sizes} bg-sky-light text-indigo hover:bg-white`,
  outlineInverse: `${base} ${sizes} border-2 border-white/70 text-white hover:border-white hover:bg-white/10`,
  text: `${base} text-link underline underline-offset-4 hover:decoration-2`,
};

export function buttonClass(variant: Variant = 'primary', extra = '') {
  return `${variants[variant]} ${extra}`.trim();
}

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  icon?: IconName;
  className?: string;
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  /** Marks a file link (e.g. a PDF) as a download. */
  download?: boolean;
  'aria-label'?: string;
}

/**
 * Link styled as a button. Uses next/link for internal routes and a plain <a>
 * for external URLs, files and "#" placeholders.
 */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  icon,
  className = '',
  external,
  download,
  ...rest
}: ButtonLinkProps) {
  const cls = buttonClass(variant, className);
  const content = (
    <>
      {children}
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );

  const isInternalRoute = href.startsWith('/') && !download && !/\.[a-z0-9]+$/i.test(href.split('?')[0]!);

  if (isInternalRoute && !external) {
    return (
      <Link href={href} className={cls} aria-label={rest['aria-label']}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={cls}
      aria-label={rest['aria-label']}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(download ? { download: '' } : {})}
    >
      {content}
    </a>
  );
}
