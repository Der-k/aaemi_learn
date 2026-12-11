import type { Metadata } from 'next';
import { NewsListingPage } from '@/components/news/NewsListingPage';

export const metadata: Metadata = {
  title: 'News',
  description: 'Placeholder: news and updates from AAEMI.',
};

export default function NewsPage() {
  return <NewsListingPage page={1} />;
}
