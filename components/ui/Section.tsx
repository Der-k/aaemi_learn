import type { ReactNode } from 'react';

type Tone = 'default' | 'muted' | 'dark';

const tones: Record<Tone, string> = {
  default: 'bg-surface text-text',
  muted: 'bg-surface-muted text-text',
  dark: 'on-dark bg-surface-dark text-white',
};

interface SectionProps {
  /** Used for the heading id and aria-labelledby. */
  id: string;
  title?: string;
  /** Short context line above the title (sentence case). Use only when it adds information. */
  eyebrow?: string;
  intro?: ReactNode;
  tone?: Tone;
  /** Visually hide the title but keep it for screen readers. */
  hideTitle?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Page section with a labelled landmark and consistent spacing. */
export function Section({ id, title, eyebrow, intro, tone = 'default', hideTitle, children, className = '' }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={`${tones[tone]} py-14 sm:py-20 ${className}`}>
      <div className="container-page">
        {(title || intro) && (
          <div className={`mb-10 max-w-3xl ${hideTitle ? 'sr-only' : ''}`}>
            {eyebrow && (
              <p className={`mb-2 font-semibold ${tone === 'dark' ? 'text-sky-light' : 'text-accent'}`}>{eyebrow}</p>
            )}
            {title && (
              <h2 id={headingId} className="text-[1.75rem] sm:text-[2.25rem]">
                {title}
              </h2>
            )}
            {intro && <div className={`mt-4 max-w-[62ch] text-lg ${tone === 'dark' ? 'text-white/85' : 'text-muted'}`}>{intro}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
