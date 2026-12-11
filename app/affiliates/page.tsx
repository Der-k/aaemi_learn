import type { Metadata } from 'next';
import { AffiliateEntry } from '@/components/blocks/AffiliateEntry';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { PageHeader } from '@/components/ui/PageHeader';
import { getAffiliates } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Affiliates',
  description: 'Placeholder: organisations AAEMI works with.',
};

export default async function AffiliatesPage() {
  const affiliates = await getAffiliates();

  return (
    <>
      <PageHeader
        title="Affiliates"
        intro="Placeholder intro: we work with respected organisations to broaden and strengthen our training."
      />
      <div className="container-page py-10 sm:py-14">
        <ul className="space-y-6">
          {affiliates.map((a) => (
            <li key={a.slug}>
              <AffiliateEntry affiliate={a} />
            </li>
          ))}
        </ul>
      </div>
      <CustomisedTrainingCallout />
      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
