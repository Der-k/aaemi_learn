import type { Metadata } from 'next';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { CourseCatalogue } from '@/components/courses/CourseCatalogue';
import { PageHeader } from '@/components/ui/PageHeader';
import { getCategories, getCourses } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Browse courses',
  description: 'Placeholder: search and filter AAEMI online courses by course type.',
};

export default async function CoursesPage() {
  const [courses, categories] = await Promise.all([getCourses(), getCategories()]);

  return (
    <>
      <PageHeader
        title="Browse courses"
        intro="Placeholder intro: find an online course by course type or keyword. Every course is self-paced, so you can start any time."
      />

      <div className="container-page py-10 sm:py-14">
        <CourseCatalogue
          courses={courses}
          categories={categories.map(({ slug, name }) => ({ slug, name }))}
          pageSize={siteConfig.pagination.coursesPerPage}
        />
      </div>

      <DownloadsBlock />
      <CustomisedTrainingCallout />
      <NewsletterSignup />
    </>
  );
}
