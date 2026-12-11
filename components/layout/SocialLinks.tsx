import { siteConfig } from '@/lib/site-config';
import type { SocialLink } from '@/lib/types';

const labels: Record<SocialLink['network'], string> = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  instagram: 'Instagram',
};

/**
 * Social profile links. Text labels for now; swap in each network's official
 * icon from its brand resources when the design is finalised.
 */
export function SocialLinks({ inverse = false, className = '' }: { inverse?: boolean; className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className}`} aria-label="Social media">
      {siteConfig.social.map((s) => (
        <li key={s.network}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm underline-offset-4 hover:underline ${inverse ? 'text-white/85 hover:text-white' : 'text-muted hover:text-indigo'}`}
          >
            {labels[s.network]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
