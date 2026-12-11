/**
 * lib/utils/date.ts
 * Date helpers. ISO date strings are parsed by hand ("YYYY-MM-DD...") so
 * output never shifts by a day because of the build machine's time zone.
 */

/** "2027-03-14" -> "14.03.2027" */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) throw new Error(`Invalid ISO date: "${iso}"`);
  return `${match[3]}.${match[2]}.${match[1]}`;
}
