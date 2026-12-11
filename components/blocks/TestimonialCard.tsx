import Image from 'next/image';
import type { Testimonial } from '@/lib/types';

/** Quote with attribution; optional star rating for course reviews. */
export function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col border-l-4 border-sky bg-surface py-2 pl-6 pr-2">
      {t.rating !== undefined && (
        <p className="mb-3 text-ocean" aria-label={`Rated ${t.rating} out of 5`}>
          <span aria-hidden="true">
            {'★'.repeat(t.rating)}
            {'☆'.repeat(5 - t.rating)}
          </span>
        </p>
      )}
      <blockquote className="flex-1 text-lg text-text">
        <p>“{t.quote}”</p>
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        {t.photo && (
          <Image src={t.photo.src} alt={t.photo.alt} width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
        )}
        <span className="text-sm">
          <span className="block font-semibold text-indigo">{t.name}</span>
          {(t.role || t.company) && <span className="text-muted">{[t.role, t.company].filter(Boolean).join(', ')}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
