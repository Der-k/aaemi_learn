/**
 * PLACEHOLDER CONTENT – replace before launch.
 * Invented quotes and people. Do not publish as real testimonials.
 * Items with courseSlug also appear in that course's "Course reviews" tab.
 * Only lib/data may import this file.
 */
import type { Testimonial } from '@/lib/types';

export const testimonials: Testimonial[] = [
  {
    id: 't1',
    quote: 'Placeholder quote: practical, well-paced and immediately useful in my day-to-day work.',
    name: 'Sample Participant A',
    role: 'Project engineer',
    company: 'Example Resources Ltd',
    featured: true,
  },
  {
    id: 't2',
    quote: 'Placeholder quote: the trainer brought real industry experience and answered every question.',
    name: 'Sample Participant B',
    role: 'Finance manager',
    company: 'Example Energy Co',
    featured: true,
  },
  {
    id: 't3',
    quote: 'Placeholder review: a clear introduction to the industry for someone with no technical background.',
    name: 'Sample Participant C',
    role: 'HR adviser',
    company: 'Example Holdings',
    courseSlug: 'introduction-to-the-oil-and-gas-industry',
    rating: 5,
    featured: false,
  },
  {
    id: 't4',
    quote: 'Placeholder review: the feedback and coaching scenarios were the most valuable part.',
    name: 'Sample Participant D',
    role: 'Team leader',
    company: 'Example Logistics',
    courseSlug: 'leading-high-performing-teams',
    rating: 4,
    featured: false,
  },
];
