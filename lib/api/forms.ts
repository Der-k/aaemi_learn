/**
 * lib/api/forms.ts
 * Typed calls for the contact and newsletter forms.
 * When NEXT_PUBLIC_API_BASE_URL is not set, every call runs in DEMO MODE:
 * it waits briefly and reports success without sending anything.
 */
import { isApiConfigured, postJson, type ApiResult } from './client';

export interface EnquiryInput {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  enquiry: string;
  /** Honeypot: must be empty. */
  website: string;
  turnstileToken: string | null;
}

export interface NewsletterInput {
  email: string;
  optIn: boolean;
  website: string;
  turnstileToken: string | null;
}

type Demo = { demo: boolean };

async function demo<T extends Record<string, unknown>>(label: string, payload: unknown, data: T): Promise<ApiResult<T & Demo>> {
  if (process.env.NODE_ENV !== 'production') console.info(`[demo mode] ${label}`, payload);
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true, data: { ...data, demo: true } };
}

async function send<T extends Record<string, unknown>>(path: string, body: unknown): Promise<ApiResult<T & Demo>> {
  const result = await postJson<T>(path, body);
  return result.ok ? { ok: true, data: { ...result.data, demo: false } } : result;
}

export function submitEnquiry(input: EnquiryInput) {
  if (!isApiConfigured()) return demo('contact', input, { ok: true });
  return send<{ ok: true }>('/v1/contact', input);
}

export function subscribeNewsletter(input: NewsletterInput) {
  if (!isApiConfigured()) return demo('newsletter', input, { ok: true, status: 'check_inbox' });
  return send<{ ok: true; status: string }>('/v1/newsletter/subscribe', input);
}

export function confirmNewsletter(token: string) {
  if (!isApiConfigured()) return demo('newsletter confirm', { token }, { ok: true, status: 'confirmed' });
  return send<{ ok: true; status: string }>('/v1/newsletter/confirm', { token });
}

export function unsubscribeNewsletter(token: string) {
  if (!isApiConfigured()) return demo('newsletter unsubscribe', { token }, { ok: true, status: 'unsubscribed' });
  return send<{ ok: true; status: string }>('/v1/newsletter/unsubscribe', { token });
}
