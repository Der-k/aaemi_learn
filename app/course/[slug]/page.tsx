import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { TestimonialCard } from '@/components/blocks/TestimonialCard';
import { CourseTabs, type TabDef } from '@/components/courses/CourseTabs';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getCategories, getCourse, getCourseSlugs, getTestimonials } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';
import { coursesFiltered } from '@/lib/utils/routes';

type Params = { slug: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  return (await getCourseSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CourseDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const [categories, reviews] = await Promise.all([getCategories(), getTestimonials({ courseSlug: slug })]);
  const category = categories.find((c) => c.slug === course.categorySlug);
  const enrolUrl = course.enrolUrl ?? siteConfig.links.enrolFallback;

  const tabs: TabDef[] = [
    {
      id: 'about',
      label: 'About this course',
      content: (
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="text-2xl">Overview</h2>
            <div className="prose-basic mt-4 text-lg">
              {course.overview.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {course.learningOutcomes.length > 0 && (
              <>
                <h3 className="mt-10 text-xl font-semibold">What you will learn</h3>
                <ul className="mt-4 space-y-3">
                  {course.learningOutcomes.map((o) => (
                    <li key={o} className="flex gap-3">
                      <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-success" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <aside aria-label="Course facts" className="space-y-4 self-start rounded-[var(--radius-card)] border border-border p-6">
            <p className="flex items-center gap-3">
              <Icon name="globe" className="h-6 w-6 shrink-0 text-primary" />
              <span>
                <span className="block text-sm text-muted">Format</span>
                <span className="font-semibold">Self-paced online</span>
              </span>
            </p>
            {course.durationLabel && (
              <p className="flex items-center gap-3">
                <Icon name="clock" className="h-6 w-6 shrink-0 text-primary" />
                <span>
                  <span className="block text-sm text-muted">Study time</span>
                  <span className="font-semibold">{course.durationLabel}</span>
                </span>
              </p>
            )}
            {course.cpd && (
              <p className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-primary text-xs font-bold">
                  CPD
                </span>
                <span>
                  <span className="block font-semibold">{course.cpd.hours} CPD hours</span>
                  {course.cpd.accreditedBy && <span className="block text-sm text-muted">{course.cpd.accreditedBy}</span>}
                </span>
              </p>
            )}
            <p className="flex items-center gap-3">
              <Icon name="calendar" className="h-6 w-6 shrink-0 text-primary" />
              <span>
                <span className="block text-sm text-muted">Start date</span>
                <span className="font-semibold">Start any time</span>
              </span>
            </p>
          </aside>
        </div>
      ),
    },
    {
      id: 'content',
      label: 'Course content',
      content: (
        <div>
          <h2 className="text-2xl">Course content</h2>
          {course.modules.length ? (
            <ol className="mt-6 grid gap-6 md:grid-cols-2">
              {course.modules.map((m, i) => (
                <li key={m.heading} className="rounded-[var(--radius-card)] border border-border p-6">
                  <h3 className="font-semibold">
                    <span className="text-muted">{String(i + 1).padStart(2, '0')}. </span>
                    {m.heading}
                  </h3>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
                    {m.topics.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-muted">A detailed course outline is coming soon.</p>
          )}
        </div>
      ),
    },
    {
      id: 'audience',
      label: 'Who should enrol',
      content: (
        <div>
          <h2 className="text-2xl">Who should enrol</h2>
          {course.audience.length ? (
            <ul className="mt-4 space-y-3">
              {course.audience.map((a) => (
                <li key={a} className="flex gap-3">
                  <Icon name="users" className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">This course is open to anyone interested in the topic.</p>
          )}
        </div>
      ),
    },
    {
      id: 'reviews',
      label: 'Course reviews',
      content: (
        <div>
          <h2 className="text-2xl">Course reviews</h2>
          {reviews.length ? (
            <ul className="mt-6 grid gap-6 md:grid-cols-2">
              {reviews.map((r) => (
                <li key={r.id}>
                  <TestimonialCard testimonial={r} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">There are no reviews for this course yet.</p>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Title block */}
      <div className="border-b border-border bg-surface-muted py-12 sm:py-16">
        <div className="container-page">
          <p className="font-semibold text-accent">Course details</p>
          <h1 className="mt-3 max-w-4xl text-[2.25rem] leading-[1.08] sm:text-[3rem] lg:text-[3.5rem]">{course.title}</h1>
          <div aria-hidden="true" className="stepped-rule mt-6">
            <span />
            <span />
            <span />
            <span />
          </div>
          {category && (
            <p className="mt-3 text-lg">
              <Link href={coursesFiltered({ category: category.slug })} className="link">
                {category.name}
              </Link>
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={enrolUrl}>Enrol now</ButtonLink>
            <ButtonLink
              href={course.overviewPdfUrl ?? siteConfig.links.courseOverviewFallback}
              variant="secondary"
              icon="download"
              download
            >
              Download course overview
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="container-page">
        <CourseTabs tabs={tabs} label="Course information" />
      </div>

      {/* Enrol call to action */}
      <section aria-labelledby="enrol-heading" className="on-dark bg-indigo py-14 text-white sm:py-16">
        <div className="container-page flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 id="enrol-heading" className="text-2xl sm:text-3xl">
              Start learning today
            </h2>
            <p className="mt-3 text-white/85">
              Enrol online and study at your own pace. Your progress is saved in your AAEMI learning account, so you can
              pick up where you left off on any device.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={enrolUrl} variant="inverse" aria-label={`Enrol now: ${course.title}`}>
              Enrol now
            </ButtonLink>
            <ButtonLink href={siteConfig.links.enquire} variant="outlineInverse">
              Enrolling a team? Contact us
            </ButtonLink>
          </div>
        </div>
      </section>

      <CustomisedTrainingCallout />
      <NewsletterSignup />
    </>
  );
}
