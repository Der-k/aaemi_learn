import Image from 'next/image';
import Link from 'next/link';
import type { Trainer } from '@/lib/types';
import { routes } from '@/lib/utils/routes';

/** Photo, name, organisation, LinkedIn link and "Read bio" link. */
export function TrainerCard({ trainer }: { trainer: Trainer }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface">
      {trainer.photo && (
        <Image
          src={trainer.photo.src}
          alt={trainer.photo.alt}
          width={trainer.photo.width ?? 400}
          height={trainer.photo.height ?? 400}
          className="aspect-square w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{trainer.name}</h3>
        {trainer.role && <p className="text-sm text-muted">{trainer.role}</p>}
        <p className="mt-1 text-sm text-muted">{trainer.organisation}</p>
        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-4 text-sm font-semibold">
          {trainer.linkedInUrl && (
            <a href={trainer.linkedInUrl} target="_blank" rel="noopener noreferrer" className="link">
              LinkedIn<span className="sr-only">: {trainer.name} (opens in a new tab)</span>
            </a>
          )}
          <Link href={routes.trainer(trainer.slug)} className="link">
            Read bio<span className="sr-only"> of {trainer.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
