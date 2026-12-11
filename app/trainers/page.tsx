import type { Metadata } from 'next';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { TrainerCard } from '@/components/blocks/TrainerCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { getTrainers } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Our trainers',
  description: 'Placeholder: meet the industry practitioners who lead AAEMI courses.',
};

export default async function TrainersPage() {
  const trainers = await getTrainers();

  return (
    <>
      <PageHeader
        title="Our trainers"
        intro="Placeholder intro: our trainers are practitioners with years of industry experience who know how to share it."
      />

      <Section id="approach" title="Our approach">
        <div className="max-w-3xl space-y-4 text-lg text-muted">
          <p>Placeholder copy: we choose trainers for their real-world expertise and their ability to teach.</p>
          <p>Placeholder copy: every trainer works with us to keep course content practical and up to date.</p>
        </div>
      </Section>

      <Section id="trainer-list" title="Meet the team" tone="muted">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((t) => (
            <li key={t.slug}>
              <TrainerCard trainer={t} />
            </li>
          ))}
        </ul>
      </Section>

      <CustomisedTrainingCallout />
      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
