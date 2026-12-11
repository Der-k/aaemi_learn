/**
 * PLACEHOLDER CONTENT – replace before launch.
 * Sample scheduled sessions. Two courses deliberately have no sessions
 * (time-and-workload-management, offshore-safety-induction) to test the empty state.
 * Only lib/data may import this file.
 */
import type { Session, SessionStatus } from '@/lib/types';

type Row = [courseSlug: string, start: string, end: string, location: string, status?: SessionStatus];

const rows: Row[] = [
  ['introduction-to-the-oil-and-gas-industry', '2027-02-08', '2027-02-10', 'perth'],
  ['introduction-to-the-oil-and-gas-industry', '2027-03-15', '2027-03-17', 'online'],
  ['introduction-to-the-oil-and-gas-industry', '2027-05-10', '2027-05-12', 'brisbane', 'limited'],
  ['mine-planning-fundamentals', '2027-02-22', '2027-02-26', 'perth'],
  ['mine-planning-fundamentals', '2027-06-07', '2027-06-11', 'brisbane'],
  ['upstream-project-cost-estimation', '2027-03-01', '2027-03-04', 'online'],
  ['upstream-project-cost-estimation', '2027-04-19', '2027-04-22', 'perth', 'full'],
  ['electrical-safety-awareness', '2027-01-25', '2027-01-26', 'sydney'],
  ['electrical-safety-awareness', '2027-04-12', '2027-04-13', 'melbourne'],
  ['maintenance-planning-and-scheduling', '2027-03-08', '2027-03-11', 'online'],
  ['maintenance-planning-and-scheduling', '2027-05-17', '2027-05-20', 'perth'],
  ['hydraulics-for-technicians', '2027-02-15', '2027-02-17', 'brisbane'],
  ['energy-economics-essentials', '2027-02-01', '2027-02-03', 'online'],
  ['energy-economics-essentials', '2027-05-03', '2027-05-05', 'online'],
  ['resource-project-economic-evaluation', '2027-03-22', '2027-03-26', 'sydney'],
  ['resource-project-economic-evaluation', '2027-06-14', '2027-06-18', 'online'],
  ['commodity-markets-and-pricing', '2027-04-06', '2027-04-07', 'online'],
  ['leading-high-performing-teams', '2027-01-27', '2027-01-29', 'online'],
  ['leading-high-performing-teams', '2027-03-10', '2027-03-12', 'melbourne'],
  ['leading-high-performing-teams', '2027-05-24', '2027-05-26', 'perth'],
  ['frontline-supervisor-development', '2027-02-23', '2027-02-26', 'brisbane'],
  ['stakeholder-engagement-and-communication', '2027-04-14', '2027-04-15', 'online'],
  ['financial-management-for-non-finance-managers', '2027-02-17', '2027-02-19', 'sydney'],
  ['financial-management-for-non-finance-managers', '2027-04-26', '2027-04-28', 'online'],
  ['joint-venture-accounting', '2027-03-29', '2027-04-01', 'perth'],
  ['budgeting-and-cost-control', '2027-05-11', '2027-05-13', 'online'],
  ['lean-operations-fundamentals', '2027-03-02', '2027-03-04', 'melbourne'],
  ['kpi-design-and-performance-reporting', '2027-02-09', '2027-02-10', 'online'],
  ['workplace-health-and-safety-leadership', '2027-02-02', '2027-02-04', 'perth'],
  ['workplace-health-and-safety-leadership', '2027-06-01', '2027-06-03', 'sydney'],
  ['environmental-management-systems', '2027-03-16', '2027-03-18', 'online'],
  ['incident-investigation-and-root-cause-analysis', '2027-04-20', '2027-04-21', 'brisbane'],
  ['incident-investigation-and-root-cause-analysis', '2027-06-22', '2027-06-23', 'online'],
  ['port-operations-management', '2027-03-08', '2027-03-11', 'brisbane'],
  ['marine-logistics-and-chartering', '2027-05-18', '2027-05-20', 'online'],
];

export const sessions: Session[] = rows.map(([courseSlug, startDate, endDate, locationSlug, status], i) => ({
  id: `session-${String(i + 1).padStart(3, '0')}`,
  courseSlug,
  startDate,
  endDate,
  locationSlug,
  status: status ?? 'open',
}));
