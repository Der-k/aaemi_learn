import type { NextConfig } from 'next';

/**
 * Static export for Cloudflare.
 * Do NOT add: rewrites, redirects, headers, middleware/proxy, route handlers,
 * server actions or ISR — none of them work with output: 'export'.
 */
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
