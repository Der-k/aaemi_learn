/**
 * Catalogue from the AAEMI API (CATALOGUE_SOURCE=api), fetched once per build.
 * The response is validated against the v1 contract; anything unexpected stops
 * the build, so Cloudflare keeps serving the last good deployment.
 * Runs only at build time (server side). No secrets are needed: the endpoint is public.
 */
import { z } from 'zod';
import { siteConfig } from '@/lib/site-config';
import type { CatalogueData } from '../validate';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** Mirrors php-api CatalogueBuilder (contract version 1). Unknown keys are ignored. */
const CatalogueSchema = z.object({
  ok: z.literal(true),
  version: z.literal(1),
  generatedAt: z.string(),
  categories: z.array(
    z.object({ slug, name: z.string().min(1), description: z.string().optional(), sortOrder: z.number() }),
  ),
  courses: z.array(
    z.object({
      moodleId: z.number().int().positive(),
      slug,
      title: z.string().min(1),
      categorySlug: slug,
      summary: z.string(),
      overview: z.array(z.string()),
      durationLabel: z.string().optional(),
      cpd: z.object({ hours: z.number().positive(), accreditedBy: z.string().optional() }).optional(),
      learningOutcomes: z.array(z.string()),
      modules: z.array(z.object({ heading: z.string(), topics: z.array(z.string()) })),
      audience: z.array(z.string()),
      overviewPdfUrl: z.string().regex(/^https:\/\//).optional(),
      trainerSlugs: z.array(z.string()),
      featured: z.boolean().optional(),
    }),
  ),
});

export function catalogueApiUrl(): string {
  const explicit = process.env.CATALOGUE_API_URL?.trim();
  if (explicit) return explicit;
  if (!siteConfig.api.baseUrl) {
    throw new Error('CATALOGUE_SOURCE=api needs CATALOGUE_API_URL or NEXT_PUBLIC_API_BASE_URL to be set.');
  }
  return `${siteConfig.api.baseUrl}/v1/catalogue`;
}

async function fetchJson(url: string): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
  throw new Error(
    `Could not load the course catalogue from ${url} (${String(lastError)}). ` +
      'The build was stopped so the live site keeps its last good version.',
  );
}

export async function loadApiCatalogue(): Promise<CatalogueData> {
  const url = catalogueApiUrl();
  const json = await fetchJson(url);
  const parsed = CatalogueSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `The catalogue from ${url} does not match contract v1:\n${z.prettifyError(parsed.error)}\n` +
        'The build was stopped so the live site keeps its last good version.',
    );
  }

  const data = parsed.data;
  return {
    source: 'api',
    categories: data.categories,
    courses: data.courses.map((c) => ({
      ...c,
      enrolUrl: `${siteConfig.moodle.url}/enrol/index.php?id=${c.moodleId}`,
    })),
  };
}
