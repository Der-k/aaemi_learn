/**
 * PLACEHOLDER CONTENT – replace before launch.
 * Only lib/data may import this file.
 * The slug "online" is used by the notice bar link (/courses/?location=online).
 */
import type { Location } from '@/lib/types';

export const locations: Location[] = [
  { slug: 'online', name: 'Live Online', mode: 'live-online' },
  { slug: 'perth', name: 'Perth', mode: 'in-person', timezone: 'Australia/Perth' },
  { slug: 'brisbane', name: 'Brisbane', mode: 'in-person', timezone: 'Australia/Brisbane' },
  { slug: 'sydney', name: 'Sydney', mode: 'in-person', timezone: 'Australia/Sydney' },
  { slug: 'melbourne', name: 'Melbourne', mode: 'in-person', timezone: 'Australia/Melbourne' },
];
