import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

/**
 * AAEMI logo. Colour version on light backgrounds, white version on indigo.
 * Source files: public/images/brand/ (553 x 179 px).
 */
export function Logo({ inverse = false, className = 'h-11 w-auto sm:h-12' }: { inverse?: boolean; className?: string }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center">
      <Image
        src={inverse ? '/images/brand/aaemi-logo-white.png' : '/images/brand/aaemi-logo.png'}
        alt={`${siteConfig.name} home`}
        width={553}
        height={179}
        priority={!inverse}
        className={className}
      />
    </Link>
  );
}
