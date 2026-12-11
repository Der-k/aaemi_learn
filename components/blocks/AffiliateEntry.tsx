import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import type { Affiliate } from '@/lib/types';

/** Affiliate entry: H2 name, description, logo, external link button. */
export function AffiliateEntry({ affiliate: a }: { affiliate: Affiliate }) {
  return (
    <article className="grid gap-6 rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:grid-cols-[1fr_200px] sm:items-center">
      <div>
        <h2 className="text-xl font-semibold">{a.name}</h2>
        <p className="mt-2 text-muted">{a.description}</p>
        <div className="mt-4">
          <ButtonLink href={a.url} variant="secondary" icon="external" external>
            Visit {a.name}
          </ButtonLink>
        </div>
      </div>
      <Image
        src={a.logo.src}
        alt={a.logo.alt}
        width={a.logo.width ?? 320}
        height={a.logo.height ?? 160}
        className="h-auto w-full max-w-[200px] rounded sm:order-none"
      />
    </article>
  );
}
