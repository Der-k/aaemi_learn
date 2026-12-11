import type { Metadata } from 'next';
import Image from 'next/image';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { IconPoints, type IconPoint } from '@/components/blocks/IconPoints';
import { LogoStrip } from '@/components/blocks/LogoStrip';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { getAccreditations, getClientLogos } from '@/lib/data';

export const metadata: Metadata = {
  title: 'About',
  description: 'Placeholder: who AAEMI is, who we train and how we work.',
};

const forBusiness: IconPoint[] = [
  { icon: 'target', title: 'Tailored to your goals', text: 'Placeholder: programmes shaped around your business priorities.' },
  { icon: 'users', title: 'Train whole teams', text: 'Placeholder: team enrolments with progress reporting for managers.' },
  { icon: 'globe', title: 'Anywhere, any time', text: 'Placeholder: staff learn online, on any device, without travel.' },
  { icon: 'chart', title: 'Measurable results', text: 'Placeholder: evaluation and reporting on training outcomes.' },
];

const forTrainees: IconPoint[] = [
  { icon: 'book', title: 'Practical learning', text: 'Placeholder: interactive exercises and real case studies.' },
  { icon: 'briefcase', title: 'Expert trainers', text: 'Placeholder: learn from people who have done the job.' },
  { icon: 'award', title: 'Recognised outcomes', text: 'Placeholder: certificates and CPD hours for many courses.' },
  { icon: 'clock', title: 'Learn at your pace', text: 'Placeholder: start any time and study whenever suits you.' },
];

export default async function AboutPage() {
  const [accreditations, logos] = await Promise.all([getAccreditations(), getClientLogos()]);

  return (
    <>
      <PageHeader
        title="About AAEMI"
        intro="Placeholder intro: founded in [year], AAEMI helps organisations and professionals build practical skills through industry-led training."
      />

      <Section id="business" title="If you’re a business" intro="Placeholder: how we support organisations.">
        <IconPoints points={forBusiness} />
      </Section>

      <Section id="trainee" title="If you’re a trainee" tone="muted" intro="Placeholder: what participants can expect.">
        <IconPoints points={forTrainees} />
      </Section>

      <Section id="how-we-succeed" title="How we succeed">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-lg text-muted">
            <p>Placeholder copy: we combine experienced trainers, practical materials and close client partnerships.</p>
            <p>Placeholder copy: every course is reviewed regularly so content stays current with industry practice.</p>
            <figure className="mt-8 border-l-4 border-primary pl-6">
              <blockquote className="text-2xl font-semibold text-text">
                <p>“Placeholder pull quote about our approach to training.”</p>
              </blockquote>
              <figcaption className="mt-2 text-base">Placeholder Name, Managing Director</figcaption>
            </figure>
          </div>
          <Image
            src="/images/placeholders/photo-about.svg"
            alt="Placeholder photo of the AAEMI team"
            width={800}
            height={600}
            className="h-auto w-full rounded-[var(--radius-card)]"
          />
        </div>
      </Section>

      <Section id="accreditations" title="Accreditations" tone="muted">
        <ul className="grid gap-6 sm:grid-cols-3">
          {accreditations.map((a) => (
            <li key={a.id} className="flex items-start gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-5">
              {a.logo && (
                <Image src={a.logo.src} alt={a.logo.alt} width={64} height={64} className="h-16 w-16 shrink-0" />
              )}
              <div>
                <h3 className="font-semibold">{a.name}</h3>
                {a.description && <p className="mt-1 text-sm text-muted">{a.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="clients" title="Some of our clients">
        <LogoStrip logos={logos} />
      </Section>

      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
