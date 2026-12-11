/**
 * Catalogue from the local placeholder files in content/ (CATALOGUE_SOURCE=local, the default).
 */
import { categories } from '@/content/categories';
import { courses } from '@/content/courses';
import type { CatalogueData } from '../validate';

export async function loadLocalCatalogue(): Promise<CatalogueData> {
  return { source: 'local', categories, courses };
}
