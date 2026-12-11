import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CustomisedTrainingCallout } from '@/components/blocks/CustomisedTrainingCallout';
import { NewsletterSignup } from '@/components/blocks/NewsletterSignup';
import { getNewsArticle, getNewsSlugs } from '@/lib/data';
import { formatDate } from '@/lib/utils/date';
import { routes } from '@/lib/utils/routes';

type Params = { slug: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  return (await getNewsSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const article = await getNewsArticle((await params).slug);
  return article ? { title: article.title, description: article.summary } : {};
}

export default async function NewsArticlePage({ params }: { params: Promise<Params> }) {
  const article = await getNewsArticle((await params).slug);
  if (!article) notFound();

  return (
    <>
      <article>
        <header className="border-b border-border bg-surface-muted py-12 sm:py-16">
          <div className="container-page max-w-3xl">
            <p className="text-sm">
              <Link href={routes.news} className="link">
                News
              </Link>
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">{article.title}</h1>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div>
                <dt className="text-muted">Published</dt>
                <dd className="font-semibold text-indigo">
                  <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                </dd>
              </div>
              {article.category && (
                <div>
                  <dt className="text-muted">Topic</dt>
                  <dd className="font-semibold text-indigo">{article.category}</dd>
                </div>
              )}
              {article.author && (
                <div>
                  <dt className="text-muted">By</dt>
                  <dd className="font-semibold text-indigo">{article.author}</dd>
                </div>
              )}
            </dl>
          </div>
        </header>
        <div className="container-page max-w-3xl py-10 sm:py-14">
          {article.image && (
            <Image
              src={article.image.src}
              alt={article.image.alt}
              width={article.image.width ?? 1200}
              height={article.image.height ?? 675}
              className="mb-8 h-auto w-full rounded-[var(--radius-card)]"
            />
          )}
          <div className="prose-basic text-lg">
            {article.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-10">
            <Link href={routes.news} className="link font-semibold">
              Back to all news
            </Link>
          </p>
        </div>
      </article>
      <CustomisedTrainingCallout />
      <NewsletterSignup />
    </>
  );
}
