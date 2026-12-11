import { CourseCard } from '@/components/blocks/CourseCard';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { LearningPath } from '@/components/blocks/LearningPath';
import { MediaSplit } from '@/components/blocks/MediaSplit';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { StatsRow } from '@/components/blocks/StatsRow';
import { TestimonialCard } from '@/components/blocks/TestimonialCard';
import { VideoBlock } from '@/components/blocks/VideoBlock';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { getFeaturedCourses, getStats, getTestimonialHeadline, getTestimonials } from '@/lib/data';
import { routes } from '@/lib/utils/routes';

export default async function HomePage() {
  const [featured, stats, headline, testimonials] = await Promise.all([
    getFeaturedCourses(2),
    getStats(),
    getTestimonialHeadline(),
    getTestimonials({ featured: true }),
  ]);

  return (
    <>
      {/* 1. Hero: headline, intro, actions, and the learning path */}
      <section aria-labelledby="hero-heading" className="overflow-hidden border-b border-border bg-surface">
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:py-24">
          <div>
            <h1
              id="hero-heading"
              className="text-[2.4rem] leading-[1.04] [font-stretch:112%] [font-weight:800] sm:text-[3.1rem] lg:text-[3.6rem]"
            >
              Online courses for the energy and minerals industries
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg text-muted sm:text-xl">
              Practical, self-paced training created by people who have done the work. Enrol any time, study on any
              device, and earn a certificate when you finish.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={routes.courses}>Browse courses</ButtonLink>
              <ButtonLink href={routes.training} variant="secondary">
                How it works
              </ButtonLink>
            </div>
          </div>
          <LearningPath className="mx-auto w-full max-w-[520px] lg:max-w-none" />
        </div>
      </section>

      {/* 2. Featured courses */}
      <Section id="featured" title="Featured courses" intro="Placeholder: a selection of popular online courses.">
        <ul className="grid gap-5 md:grid-cols-2">
          {featured.map((c) => (
            <li key={c.slug}>
              <CourseCard course={c} showDuration />
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <ButtonLink href={routes.courses} variant="secondary">
            See all courses
          </ButtonLink>
        </div>
      </Section>

      {/* 3. Trainers teaser */}
      <MediaSplit
        id="trainers-teaser"
        title="Learn from industry practitioners"
        tone="muted"
        image={{ src: '/images/placeholders/photo-trainers.svg', alt: 'Placeholder photo of a trainer recording a lesson', width: 800, height: 600 }}
        cta={{ label: 'Meet our trainers', href: routes.trainers }}
      >
        <p>
          Placeholder copy: our trainers combine deep technical knowledge with years of practical industry experience.
        </p>
      </MediaSplit>

      {/* 4. Video */}
      <VideoBlock title="See how we train" caption="Placeholder: an introductory video from our trainers will appear here." />

      {/* 5. Training approach */}
      <MediaSplit
        id="approach"
        title="Our training approach"
        reverse
        tone="muted"
        image={{ src: '/images/placeholders/photo-training.svg', alt: 'Placeholder photo of a learner studying online', width: 800, height: 600 }}
        cta={{ label: 'Our training', href: routes.training }}
      >
        <p>
          Placeholder copy: short, practical lessons built around real case studies, with quizzes and a
          certificate on completion. Study on any device, whenever suits you.
        </p>
      </MediaSplit>

      {/* 6. Stats row */}
      <Section id="stats" title="Our reach" hideTitle>
        <StatsRow stats={stats} />
      </Section>

      {/* 7. Testimonials */}
      <Section id="testimonials" title="What learners say" tone="muted">
        <p className="mb-10 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-lg text-muted">
          <strong className="text-[2.75rem] leading-none text-indigo [font-stretch:118%] [font-weight:800]">
            {headline.value}
          </strong>
          <span>{headline.label}</span>
        </p>
        <ul className="grid gap-10 md:grid-cols-2">
          {testimonials.slice(0, 2).map((t) => (
            <li key={t.id}>
              <TestimonialCard testimonial={t} />
            </li>
          ))}
        </ul>
      </Section>

      {/* 8–9. Newsletter, downloads */}
      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
