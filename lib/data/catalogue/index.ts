/**
 * Chooses where the course catalogue comes from, once per build process.
 *   CATALOGUE_SOURCE=local (default) -> content/*.ts placeholder files
 *   CATALOGUE_SOURCE=api             -> GET {API}/v1/catalogue (Moodle + MySQL)
 */
import { loadApiCatalogue } from './api';
import { loadLocalCatalogue } from './local';
import type { CatalogueData } from '../validate';

let cached: Promise<CatalogueData> | null = null;

export function catalogueSource(): 'local' | 'api' {
  const value = (process.env.CATALOGUE_SOURCE ?? 'local').trim().toLowerCase();
  if (value !== 'local' && value !== 'api') {
    throw new Error(`CATALOGUE_SOURCE must be "local" or "api" (got "${value}").`);
  }
  return value;
}

export function loadCatalogue(): Promise<CatalogueData> {
  cached ??= catalogueSource() === 'api' ? loadApiCatalogue() : loadLocalCatalogue();
  return cached;
}
