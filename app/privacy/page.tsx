import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/PageHeader';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: 'Privacy policy' };

/** PLACEHOLDER legal page. Replace with text approved by AAEMI's legal adviser before launch. */
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy policy" intro="Placeholder: this is not a real privacy policy." />
      <div className="container-page max-w-3xl py-10 sm:py-14">
        <div className="prose-basic text-lg">
          <p className="rounded border-2 border-[#92400e] p-4 font-semibold">
            Placeholder text. Replace this page with a privacy policy reviewed for AAEMI before the site goes live.
          </p>
          <h2>Information we collect</h2>
          <p>Placeholder: describe what personal information is collected through enquiry and newsletter forms.</p>
          <h2>How we use information</h2>
          <p>Placeholder: explain how information is used, stored and who it is shared with.</p>
          <h2 id="cookies">Cookies</h2>
          <p>
            Placeholder: this site does not currently set analytics or marketing cookies. If cookies are added later,
            the cookie settings link in the footer will open a consent manager.
          </p>
          <h2>Contact</h2>
          <p>
            Placeholder: questions about privacy can be sent to{' '}
            <a href={`mailto:${siteConfig.contact.email}`} className="link">
              {siteConfig.contact.email}
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
