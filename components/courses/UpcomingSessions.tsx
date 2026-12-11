'use client';

import { useId, useMemo, useState, useSyncExternalStore } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import type { SessionStatus } from '@/lib/types';
import { dateKey, formatDateRange, todayKey } from '@/lib/utils/date';

export interface SessionRow {
  id: string;
  startDate: string;
  endDate: string;
  locationSlug: string;
  locationName: string;
  status: SessionStatus;
}

interface UpcomingSessionsProps {
  courseTitle: string;
  sessions: SessionRow[];
  bookNowHref: string;
  enquireHref: string;
}

const statusLabel: Record<SessionStatus, string> = {
  open: 'Places available',
  limited: 'Limited places',
  full: 'Full',
  cancelled: 'Cancelled',
};

// Today's date is read only in the browser, so an old static build never shows past sessions.
const noopSubscribe = () => () => {};
const getToday = () => todayKey();
const getServerToday = () => '';

/** "Upcoming courses" block: location filter, date sort, Book Now / Enquire per session. */
export function UpcomingSessions({ courseTitle, sessions, bookNowHref, enquireHref }: UpcomingSessionsProps) {
  const id = useId();
  const today = useSyncExternalStore(noopSubscribe, getToday, getServerToday);
  const [location, setLocation] = useState('');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const locationOptions = useMemo(() => {
    const map = new Map(sessions.map((s) => [s.locationSlug, s.locationName]));
    return [...map].map(([slug, name]) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions]);

  const visible = sessions
    .filter((s) => !today || dateKey(s.startDate) >= today)
    .filter((s) => !location || s.locationSlug === location)
    .sort((a, b) => (order === 'asc' ? 1 : -1) * a.startDate.localeCompare(b.startDate));

  if (!sessions.length) {
    return (
      <p className="rounded-[var(--radius-card)] border border-border p-6">
        No dates are scheduled yet.{' '}
        <a href={enquireHref} className="link">
          Enquire about this course
        </a>{' '}
        and we’ll let you know when new dates are confirmed.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor={`${id}-loc`} className="mb-1 block text-sm font-semibold">
            Location
          </label>
          <select id={`${id}-loc`} value={location} onChange={(e) => setLocation(e.target.value)} className="field-input">
            <option value="">All locations</option>
            {locationOptions.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-sort`} className="mb-1 block text-sm font-semibold">
            Sort by date
          </label>
          <select
            id={`${id}-sort`}
            value={order}
            onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')}
            className="field-input"
          >
            <option value="asc">Soonest first</option>
            <option value="desc">Latest first</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {visible.length} session{visible.length === 1 ? '' : 's'} shown
      </p>

      {visible.length ? (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {visible.map((s) => {
            const when = formatDateRange(s.startDate, s.endDate);
            return (
              <li key={s.id} className="grid gap-3 py-4 sm:grid-cols-[1.3fr_1fr_1fr_auto] sm:items-center">
                <p className="font-semibold">
                  <time dateTime={s.startDate}>{when}</time>
                </p>
                <p>{s.locationName}</p>
                <p className="text-sm text-muted">{statusLabel[s.status]}</p>
                <div className="flex flex-wrap gap-2">
                  {s.status !== 'full' && (
                    <ButtonLink href={bookNowHref} aria-label={`Book now: ${courseTitle}, ${when}, ${s.locationName}`}>
                      Book Now
                    </ButtonLink>
                  )}
                  <ButtonLink
                    href={enquireHref}
                    variant="secondary"
                    aria-label={`Enquire: ${courseTitle}, ${when}, ${s.locationName}`}
                  >
                    Enquire
                  </ButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 rounded-[var(--radius-card)] border border-border p-6">No upcoming sessions for this location.</p>
      )}
    </div>
  );
}
