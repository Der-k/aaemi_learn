import type { Metadata } from 'next';
import { NewsletterLinkAction } from '@/components/forms/NewsletterLinkAction';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = {
  title: 'Confirm your subscription',
  robots: { index: false, follow: false },
};

/** Opened from the confirmation email: /newsletter/confirm/?token=... */
export default function NewsletterConfirmPage() {
  return (
    <>
      <PageHeader
        title="Confirm your subscription"
        intro="Press the button below to start receiving training news and course updates from AAEMI."
      />
      <div className="container-page py-10 sm:py-14">
        <NewsletterLinkAction kind="confirm" />
      </div>
    </>
  );
}
