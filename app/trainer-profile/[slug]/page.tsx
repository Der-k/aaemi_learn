import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CourseCard } from '@/components/blocks/CourseCard';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { getCoursesForTrainer, getTrainer, getTrainerSlugs } from '@/lib/data';
import { routes } from '@/lib/utils/routes';

type Params = { slug: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  return (await getTrainerSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const trainer = await getTrainer((await params).slug);
  return trainer ? { title: trainer.name, description: trainer.shortBio } : {};
}

export default async function TrainerProfilePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const trainer = await getTrainer(slug);
  if (!trainer) notFound();
  const courses = await getCoursesForTrainer(slug);

  return (
    <>
      <div className="border-b border-border bg-surface-muted py-12 sm:py-16">
        <div className="container-page grid items-center gap-8 md:grid-cols-[240px_1fr]">
          {trainer.photo && (
            <Image
              src={trainer.photo.src}
              alt={trainer.photo.alt}
              width={trainer.photo.width ?? 400}
              height={trainer.photo.height ?? 400}
              className="h-60 w-60 rounded-[var(--radius-card)] object-cover"
            />
          )}
          <div>
            <p className="text-sm">
              <Link href={routes.trainers} className="link">
                Our trainers
              </Link>
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">{trainer.name}</h1>
            {trainer.role && <p className="mt-2 text-lg">{trainer.role}</p>}
            <p className="text-muted">{trainer.organisation}</p>
            {trainer.linkedInUrl && (
              <div className="mt-5">
                <ButtonLink href={trainer.linkedInUrl} variant="secondary" icon="external" external>
                  LinkedIn profile
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </div>

      <Section id="bio" title="Biography">
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="prose-basic max-w-3xl text-lg">
            {trainer.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {trainer.specialisms?.length ? (
            <aside aria-labelledby="specialisms-heading" className="rounded-[var(--radius-card)] border border-border p-6">
              <h3 id="specialisms-heading" className="font-semibold">
                Specialisms
              </h3>
              <ul className="mt-3 space-y-1 text-muted">
                {trainer.specialisms.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </Section>

      {courses.length > 0 && (
        <Section id="courses" title={`Courses led by ${trainer.name}`} tone="muted">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <li key={c.slug}>
                <CourseCard course={c} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CustomisedTrainingCallout />
      <NewsletterSignup />
    </>
  );
}
