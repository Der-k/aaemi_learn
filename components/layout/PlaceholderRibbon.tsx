import { siteConfig } from '@/lib/site-config';

/** "Sample content" marker. Turn off with siteConfig.showPlaceholderRibbon = false. */
export function PlaceholderRibbon() {
  if (!siteConfig.showPlaceholderRibbon) return null;
  return (
    <p
      role="note"
      className="pointer-events-none fixed bottom-3 left-3 z-50 rounded bg-[#92400e] px-3 py-1.5 text-xs font-semibold text-white"
    >
      Sample content: placeholder text and images
    </p>
  );
}
