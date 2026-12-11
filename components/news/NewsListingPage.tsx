import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsList } from '@/components/blocks/NewsList';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { getNewsPage } from '@/lib/data';
import { routes } from '@/lib/utils/routes';

/** Shared body for /news/ (page 1) and /news/page/[page]/. */
export async function NewsListingPage({ page }: { page: number }) {
  const result = await getNewsPage(page);

  return (
    <>
      <PageHeader
        title="News"
        intro={result.page > 1 ? `Page ${result.page} of ${result.totalPages}` : 'Placeholder intro: the latest updates from AAEMI.'}
      />
      <div className="container-page py-10 sm:py-14">
        <NewsList items={result.items} />
        <Pagination page={result.page} totalPages={result.totalPages} hrefFor={routes.newsPage} label="News pages" />
      </div>
      <CustomisedTrainingCallout />
      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
