/**
 * PLACEHOLDER CONTENT – replace before launch.
 * 14 client-logo placeholders for the About page logo strip.
 * Only lib/data may import this file.
 */
import type { ClientLogo } from '@/lib/types';

export const clientLogos: ClientLogo[] = Array.from({ length: 14 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0');
  return {
    id: `client-${n}`,
    name: `Placeholder Client ${n}`,
    logo: {
      src: `/images/placeholders/client-${n}.svg`,
      alt: `Placeholder Client ${n} logo`,
      width: 240,
      height: 120,
    },
  };
});
