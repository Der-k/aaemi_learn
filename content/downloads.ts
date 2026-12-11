/**
 * PLACEHOLDER CONTENT – replace before launch.
 * Files live in public/downloads/ and are blank placeholder PDFs.
 * Only lib/data may import this file.
 */
import type { Download } from '@/lib/types';

export const downloads: Download[] = [
  {
    id: 'course-catalogue',
    title: 'Online course catalogue 2027',
    kind: 'catalogue',
    fileUrl: '/downloads/aaemi-course-catalogue-2027.pdf',
    fileType: 'PDF',
    sortOrder: 1,
  },
  {
    id: 'brochure',
    title: 'AAEMI training brochure',
    kind: 'brochure',
    fileUrl: '/downloads/aaemi-brochure.pdf',
    fileType: 'PDF',
    sortOrder: 2,
  },
];
