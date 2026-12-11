import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import type { CourseSummary } from '@/lib/types';
import { routes } from '@/lib/utils/routes';

interface CourseCardProps {
  course: CourseSummary;
  /** Show the study-time line (e.g. "Approx. 12 hours, self-paced"). */
  showDuration?: boolean;
  headingLevel?: 'h2' | 'h3';
}

/**
 * Category + title (MDT pattern), with an optional study-time line.
 * A sky-blue step sits on the top edge, a nod to the logo's bars.
 * The whole card is clickable via the title link's stretched ::after.
 */
export function CourseCard({ course, showDuration, headingLevel: H = 'h3' }: CourseCardProps) {
  return (
    <article className="group relative flex h-full flex-col rounded-[var(--radius-card)] border border-border bg-surface p-6 pt-7 transition-colors hover:border-indigo">
      <span aria-hidden="true" className="absolute left-6 top-0 h-1 w-10 bg-sky transition-[width] duration-200 group-hover:w-16" />
      <p className="text-sm font-semibold text-accent">{course.categoryName}</p>
      <H className="mt-2 text-[1.2rem] leading-snug">
        <Link
          href={routes.course(course.slug)}
          className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
        >
          {course.title}
        </Link>
      </H>

      {showDuration && (
        <p className="mt-auto inline-flex items-center gap-2 pt-5 text-sm text-muted">
          <Icon name="clock" className="h-4 w-4 text-ocean" />
          {course.durationLabel ? `${course.durationLabel}, self-paced` : 'Self-paced'}
        </p>
      )}
    </article>
  );
}
