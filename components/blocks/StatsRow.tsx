import type { Stat } from '@/lib/types';

/** Row of headline figures (3 on the home page). */
export function StatsRow({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid gap-10 sm:grid-cols-3 sm:gap-8">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse gap-1 border-l-4 border-sky pl-5">
          <dt className="text-muted">{s.label}</dt>
          <dd className="text-[2.75rem] leading-none text-indigo [font-stretch:118%] [font-weight:800]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
