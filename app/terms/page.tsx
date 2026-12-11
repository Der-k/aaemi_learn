import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = { title: 'Terms and conditions' };

/** PLACEHOLDER legal page. Replace with text approved by AAEMI's legal adviser before launch. */
export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms and conditions" intro="Placeholder: these are not real terms." />
      <div className="container-page max-w-3xl py-10 sm:py-14">
        <div className="prose-basic text-lg">
          <p className="rounded border-2 border-[#92400e] p-4 font-semibold">
            Placeholder text. Replace this page with terms reviewed for AAEMI before the site goes live.
          </p>
          <h2>Enrolments</h2>
          <p>Placeholder: how enrolment works, how long course access lasts, and team enrolments.</p>
          <h2>Payments and refunds</h2>
          <p>Placeholder: payment terms, refunds and transfers between courses.</p>
          <h2>Course changes</h2>
          <p>Placeholder: what happens if a course is updated or withdrawn.</p>
          <h2>Use of this website</h2>
          <p>Placeholder: acceptable use and intellectual property in course materials.</p>
        </div>
      </div>
    </>
  );
}
