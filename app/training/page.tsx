import type { Metadata } from 'next';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { TestimonialCard } from '@/components/blocks/TestimonialCard';
import { ButtonLink } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { getTestimonials } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';
import { routes } from '@/lib/utils/routes';

export const metadata: Metadata = {
  title: 'Our training',
  description: 'Placeholder: how AAEMI online courses work, for individuals and teams.',
};

const howItWorks: { icon: IconName; title: string; text: string }[] = [
  { icon: 'globe', title: 'Learn anywhere', text: 'Placeholder: every course is online. Study on a computer, tablet or phone.' },
  { icon: 'clock', title: 'At your own pace', text: 'Placeholder: enrol any time and work through each module when it suits you.' },
  { icon: 'award', title: 'Certificate on completion', text: 'Placeholder: finish the modules and quizzes to receive your certificate and any CPD hours.' },
];

/** Steps from enrolment to certificate: the same four steps as the home page learning path. */
const steps = [
  { title: 'Enrol', text: 'Find a course, press Enrol now and sign in to your AAEMI learning account.', badge: 'bg-sky-light text-indigo' },
  { title: 'Learn', text: 'Work through short lessons and case studies at your own pace.', badge: 'bg-sky text-indigo' },
  { title: 'Practise', text: 'Check your understanding with quizzes and practical scenarios.', badge: 'bg-ocean text-white' },
  { title: 'Certify', text: 'Download your certificate, with CPD hours where they apply.', badge: 'bg-indigo text-white' },
];

export default async function TrainingPage() {
  const testimonials = await getTestimonials();

  return (
    <>
      <PageHeader
        title="Our training"
        intro="Placeholder intro: all AAEMI courses are delivered online through our learning platform, so you can learn wherever and whenever suits you."
      />

      <Section id="how-it-works" title="Training that fits around you">
        <ul className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((r) => (
            <li key={r.title} className="rounded-[var(--radius-card)] border border-border p-6">
              <Icon name={r.icon} className="h-7 w-7 text-primary" />
              <h3 className="mt-3 text-lg font-semibold">{r.title}</h3>
              <p className="mt-2 text-muted">{r.text}</p>
            </li>
          ))}
        </ul>

        <h3 className="mt-12 text-xl font-semibold">How it works</h3>
        <ol className="mt-4 grid gap-4 md:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-[var(--radius-card)] bg-surface-muted p-5">
              <p className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${step.badge}`}
                >
                  {i + 1}
                </span>
                <span className="text-lg font-semibold text-indigo [font-stretch:106%]">{step.title}</span>
              </p>
              <p className="mt-3 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={routes.courses}>
            Browse courses
          </ButtonLink>
          <ButtonLink href={siteConfig.links.login} variant="secondary">
            Go to my learning
          </ButtonLink>
        </div>
      </Section>

      <DownloadsBlock
        id="catalogue"
        title="Course catalogue"
        kind="catalogue"
        tone="muted"
        intro="Placeholder copy: download the full list of online courses, with outlines and study times."
      />

      <Section
        id="teams"
        title="For teams and organisations"
        intro="Placeholder copy: enrol your whole team at once, track progress, and ask us about online courses tailored to your procedures."
      >
        <ButtonLink href={routes.contact}>
          Enquire about team enrolments
        </ButtonLink>
      </Section>

      <Section id="feedback" title="Learner feedback" tone="muted">
        <ul className="grid gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.id}>
              <TestimonialCard testimonial={t} />
            </li>
          ))}
        </ul>
      </Section>

      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
