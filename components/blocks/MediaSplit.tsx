import Image from 'next/image';
import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import type { Image as ImageType } from '@/lib/types';

interface MediaSplitProps {
  id: string;
  title: string;
  children: ReactNode;
  image: ImageType;
  cta?: { label: string; href: string };
  /** Put the image on the left on large screens. */
  reverse?: boolean;
  tone?: 'default' | 'muted';
}

/** Text + CTA beside a photo (home trainers teaser, training approach). */
export function MediaSplit({ id, title, children, image, cta, reverse, tone = 'default' }: MediaSplitProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`${tone === 'muted' ? 'bg-surface-muted' : 'bg-surface'} py-12 sm:py-16`}
    >
      <div className="container-page grid items-center gap-10 lg:grid-cols-2">
        <div className={reverse ? 'lg:order-2' : ''}>
          <h2 id={`${id}-heading`} className="text-2xl sm:text-3xl">
            {title}
          </h2>
          <div className="mt-4 space-y-4 text-lg text-muted">{children}</div>
          {cta && (
            <div className="mt-6">
              <ButtonLink href={cta.href}>
                {cta.label}
              </ButtonLink>
            </div>
          )}
        </div>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width ?? 800}
          height={image.height ?? 600}
          className={`h-auto w-full rounded-[var(--radius-card)] ${reverse ? 'lg:order-1' : ''}`}
        />
      </div>
    </section>
  );
}
