import Image from 'next/image';
import { Icon } from '@/components/ui/Icon';
import { Section } from '@/components/ui/Section';

/**
 * PLACEHOLDER video block. When a real video exists, replace the poster with a
 * small client component that loads the player only after a click
 * (keeps third-party scripts off the initial page load), plus captions.
 */
export function VideoBlock({ title, caption }: { title: string; caption: string }) {
  return (
    <Section id="video" title={title}>
      <figure>
        <div className="relative overflow-hidden rounded-[var(--radius-card)]">
          <Image
            src="/images/placeholders/video-poster.svg"
            alt="Placeholder for an introductory video"
            width={1280}
            height={720}
            className="h-auto w-full"
          />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary/90 text-on-primary"
          >
            <Icon name="play" className="h-8 w-8" />
          </span>
        </div>
        <figcaption className="mt-3 text-sm text-muted">{caption}</figcaption>
      </figure>
    </Section>
  );
}
