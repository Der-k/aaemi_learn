import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { PlaceholderRibbon } from '@/components/layout/PlaceholderRibbon';
import { SkipLink } from '@/components/layout/SkipLink';
import { siteConfig } from '@/lib/site-config';
import '@fontsource-variable/archivo/wdth.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Professional training`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  // Placeholder site: keep it out of search engines until launch.
  robots: siteConfig.showPlaceholderRibbon ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: '#262262',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU">
      <body className="flex min-h-screen flex-col antialiased">
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer />
        <PlaceholderRibbon />
      </body>
    </html>
  );
}
