import type { Metadata } from 'next';
import { NewsletterLinkAction } from '@/components/forms/NewsletterLinkAction';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
};

/** Opened from the unsubscribe link in a newsletter: /newsletter/unsubscribe/?token=... */
export default function NewsletterUnsubscribePage() {
  return (
    <>
      <PageHeader title="Unsubscribe" intro="Press the button below to stop receiving AAEMI newsletters." />
      <div className="container-page py-10 sm:py-14">
        <NewsletterLinkAction kind="unsubscribe" />
      </div>
    </>
  );
}
