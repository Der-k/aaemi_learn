/**
 * lib/api/client.ts
 * Small JSON client for the forms API. Browser-only (used by client components).
 */
import { siteConfig } from '@/lib/site-config';

export type ApiFailure = {
  ok: false;
  status: number;
  code: string;
  message: string;
  /** Field-level messages from server-side validation, keyed by field name. */
  fields?: Record<string, string>;
};

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

const TIMEOUT_MS = 15000;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function isApiConfigured(): boolean {
  return siteConfig.api.baseUrl !== '';
}

export async function postJson<T extends Record<string, unknown>>(path: string, body: unknown): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${siteConfig.api.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'omit',
      signal: controller.signal,
    });

    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      // Non-JSON response (e.g. a hosting error page); handled below.
    }

    if (res.ok && isRecord(json) && json.ok === true) {
      return { ok: true, data: json as T };
    }

    const err = isRecord(json) && isRecord(json.error) ? json.error : {};
    const fields = isRecord(err.fields)
      ? Object.fromEntries(Object.entries(err.fields).filter((e): e is [string, string] => typeof e[1] === 'string'))
      : undefined;

    return {
      ok: false,
      status: res.status,
      code: typeof err.code === 'string' ? err.code : `http_${res.status}`,
      message:
        typeof err.message === 'string' ? err.message : 'Something went wrong. Please try again or contact us by email.',
      fields,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      code: 'network',
      message: 'We couldn’t reach the server. Check your connection and try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
