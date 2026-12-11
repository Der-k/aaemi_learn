import { Icon } from '@/components/ui/Icon';
import { Section } from '@/components/ui/Section';
import { getDownloads } from '@/lib/data';
import type { DownloadKind } from '@/lib/types';

interface DownloadsBlockProps {
  title?: string;
  /** Limit to one kind, e.g. 'catalogue' on the Training page. */
  kind?: DownloadKind;
  id?: string;
  tone?: 'default' | 'muted';
  intro?: string;
}

/** Catalogue and brochure downloads (server component; reads via the data layer). */
export async function DownloadsBlock({
  title = 'Downloads',
  kind,
  id = 'downloads',
  tone = 'muted',
  intro,
}: DownloadsBlockProps) {
  const items = await getDownloads(kind);
  if (!items.length) return null;

  return (
    <Section id={id} title={title} tone={tone} intro={intro}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((d) => (
          <li key={d.id}>
            <a
              href={d.fileUrl}
              download=""
              className="group flex h-full items-center gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-5 font-semibold text-indigo transition-colors hover:border-indigo"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded bg-indigo text-sky-light">
                <Icon name="download" />
              </span>
              <span>
                {d.title}
                <span className="block text-sm font-normal text-muted">
                  {d.fileType}
                  {d.fileSizeKb ? `, ${d.fileSizeKb} KB` : ''}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
