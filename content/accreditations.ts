/**
 * PLACEHOLDER CONTENT – replace before launch.
 * Only lib/data may import this file.
 */
import type { Accreditation } from '@/lib/types';

export const accreditations: Accreditation[] = [
  {
    id: 'acc-1',
    name: 'Placeholder CPD Accreditation',
    description: 'Placeholder: many of our courses count towards continuing professional development.',
    logo: { src: '/images/placeholders/accreditation-1.svg', alt: 'Placeholder CPD accreditation badge', width: 160, height: 160 },
  },
  {
    id: 'acc-2',
    name: 'Placeholder Quality Standard',
    description: 'Placeholder: our training processes are certified to a recognised quality standard.',
    logo: { src: '/images/placeholders/accreditation-2.svg', alt: 'Placeholder quality standard badge', width: 160, height: 160 },
  },
  {
    id: 'acc-3',
    name: 'Placeholder Industry Body Membership',
    description: 'Placeholder: we are a member of a national training industry body.',
    logo: { src: '/images/placeholders/accreditation-3.svg', alt: 'Placeholder industry body badge', width: 160, height: 160 },
  },
];
