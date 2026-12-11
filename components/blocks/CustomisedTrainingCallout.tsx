import { ButtonLink } from '@/components/ui/Button';
import { routes } from '@/lib/utils/routes';

/** "Need customised training?" prompt used on several pages. */
export function CustomisedTrainingCallout() {
  return (
    <section aria-labelledby="callout-heading" className="bg-surface py-12 sm:py-16">
      <div className="container-page">
        <div className="flex flex-col items-start gap-6 rounded-[var(--radius-card)] border border-border bg-surface-muted p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="max-w-2xl">
            <h2 id="callout-heading" className="text-2xl">
              Need customised training?
            </h2>
            <p className="mt-2 text-muted">
              Placeholder copy: we can tailor online courses to your team and your procedures, and enrol your whole
              team at once. Tell us what you need.
            </p>
          </div>
          <ButtonLink href={routes.contact}>
            Contact us
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
