import type { Metadata } from 'next';
import { DownloadsBlock } from '@/components/blocks/DownloadsBlock';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { ContactForm } from '@/components/forms/ContactForm';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/ui/PageHeader';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Placeholder: send AAEMI an enquiry about online courses or team enrolments.',
};

export default function ContactPage() {
  const { contact } = siteConfig;

  return (
    <>
      <PageHeader
        title="Contact us"
        intro="Placeholder intro: ask about a course, enrol a team or discuss customised online training. Fields marked * are required."
      />

      <div className="container-page grid gap-12 py-10 sm:py-14 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="enquiry-heading">
          <h2 id="enquiry-heading" className="mb-6 text-2xl">
            Send an enquiry
          </h2>
          <ContactForm />
        </section>

        <section aria-labelledby="details-heading" className="self-start rounded-[var(--radius-card)] bg-surface-muted p-6">
          <h2 id="details-heading" className="text-2xl">
            Contact details
          </h2>
          <address className="mt-6 space-y-5 not-italic">
            <p className="flex gap-3">
              <Icon name="mapPin" className="mt-1 h-5 w-5 shrink-0" />
              <span>
                <span className="block font-semibold">{contact.organisation}</span>
                {contact.addressLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </p>
            <p className="flex gap-3">
              <Icon name="phone" className="mt-1 h-5 w-5 shrink-0" />
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="link">
                {contact.phone}
              </a>
            </p>
            <p className="flex gap-3">
              <Icon name="mail" className="mt-1 h-5 w-5 shrink-0" />
              <a href={`mailto:${contact.email}`} className="link">
                {contact.email}
              </a>
            </p>
          </address>
        </section>
      </div>

      <NewsletterSignup />
      <DownloadsBlock />
    </>
  );
}
