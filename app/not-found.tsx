import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { routes } from '@/lib/utils/routes';

export const metadata: Metadata = { title: 'Page not found' };

/** Exported as out/404.html, which Cloudflare serves for unknown URLs. */
export default function NotFound() {
  return (
    <PageHeader title="Page not found" intro="Sorry, we couldn’t find that page. It may have moved or no longer exists.">
      <ButtonLink href={routes.home}>Go to the home page</ButtonLink>
      <ButtonLink href={routes.courses} variant="secondary">
        Browse courses
      </ButtonLink>
    </PageHeader>
  );
}
