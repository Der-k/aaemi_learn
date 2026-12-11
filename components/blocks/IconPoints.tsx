import { Icon, type IconName } from '@/components/ui/Icon';

export interface IconPoint {
  icon: IconName;
  title: string;
  text: string;
}

/** Grid of icon + short text points (About page audience sections). */
export function IconPoints({ points }: { points: IconPoint[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {points.map((p) => (
        <li key={p.title} className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
          <span className="grid h-12 w-12 place-items-center rounded bg-indigo text-sky-light">
            <Icon name={p.icon} className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
          <p className="mt-2 text-muted">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}
