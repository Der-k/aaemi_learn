import Image from 'next/image';
import type { ClientLogo } from '@/lib/types';

/** Grid of client logos (About page). */
export function LogoStrip({ logos }: { logos: ClientLogo[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
      {logos.map((l) => (
        <li key={l.id} className="rounded border border-border bg-surface p-2">
          <Image src={l.logo.src} alt={l.logo.alt} width={l.logo.width ?? 240} height={l.logo.height ?? 120} className="h-auto w-full" />
        </li>
      ))}
    </ul>
  );
}
