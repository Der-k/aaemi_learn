import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  /** Short context line above the title (sentence case). */
  eyebrow?: string;
  intro?: ReactNode;
  children?: ReactNode;
}

/** The single H1 block at the top of an inner page, with the logo's stepped rule beneath it. */
export function PageHeader({ title, eyebrow, intro, children }: PageHeaderProps) {
  return (
    <div className="border-b border-border bg-surface-muted pb-12 pt-12 sm:pb-16 sm:pt-16">
      <div className="container-page">
        <div className="max-w-4xl">
          {eyebrow && <p className="mb-3 font-semibold text-accent">{eyebrow}</p>}
          <h1 className="text-[2.25rem] leading-[1.08] sm:text-[3rem] lg:text-[3.5rem]">{title}</h1>
          <div aria-hidden="true" className="stepped-rule mt-6">
            <span />
            <span />
            <span />
            <span />
          </div>
          {intro && <div className="mt-6 max-w-[62ch] text-lg text-muted">{intro}</div>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </div>
  );
}
