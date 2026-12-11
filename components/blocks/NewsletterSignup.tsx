'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Honeypot } from '@/components/forms/Honeypot';
import { isTurnstileEnabled, Turnstile } from '@/components/forms/Turnstile';
import { subscribeNewsletter } from '@/lib/api/forms';
import { isValidEmail } from '@/lib/utils/validation';

type Status = 'idle' | 'submitting' | 'success';

/** Must match NewsletterController::CONSENT_TEXT in php-api. */
const CONSENT_TEXT = 'I agree to receive training news and updates from AAEMI. I can unsubscribe at any time.';

/**
 * "Stay informed" signup: email + opt-in checkbox + Subscribe.
 * Uses double opt-in: the API emails a confirmation link.
 * The Turnstile script loads only after the visitor starts using the form,
 * so ordinary page views don't download it.
 */
export function NewsletterSignup() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [optIn, setOptIn] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; optIn?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [demo, setDemo] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const optInRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEngaged(true);
    setFormError(null);
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!optIn) next.optIn = 'Please confirm you want to receive our emails.';
    setErrors(next);
    if (next.email) return emailRef.current?.focus();
    if (next.optIn) return optInRef.current?.focus();
    if (isTurnstileEnabled() && !token) {
      setFormError('Please complete the security check, then press Subscribe again.');
      return;
    }

    setStatus('submitting');
    const result = await subscribeNewsletter({ email: email.trim(), optIn, website: honeypot, turnstileToken: token });
    if (result.ok) {
      setDemo(result.data.demo);
      setStatus('success');
      return;
    }

    setResetSignal((n) => n + 1);
    setStatus('idle');
    if (result.fields?.email || result.fields?.optIn) {
      setErrors({ email: result.fields.email, optIn: result.fields.optIn });
    } else {
      setFormError(
        result.code === 'rate_limited' ? 'Too many attempts. Please wait a few minutes and try again.' : result.message,
      );
    }
  }

  const errorText = 'mt-1 text-sm font-semibold text-[#fecaca]';

  return (
    <section aria-labelledby={`${id}-h`} className="on-dark bg-indigo py-14 text-white sm:py-20">
      <div className="container-page grid gap-8 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 id={`${id}-h`} className="text-[1.75rem] sm:text-[2.25rem]">
            Stay informed
          </h2>
          <p className="mt-3 max-w-[46ch] text-lg text-white/85">
            Placeholder copy: get new online courses and training news by email.
          </p>
        </div>

        {status === 'success' ? (
          <div role="status" className="rounded border border-sky-light/60 p-5">
            <p className="font-semibold">Almost done: please check your inbox.</p>
            <p className="mt-1 text-sm text-white/85">
              {demo
                ? '(Demo mode: the form is not connected to the server yet, so no email was sent.)'
                : 'We’ve sent you an email with a link to confirm your subscription.'}
            </p>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} onFocus={() => setEngaged(true)} className="relative space-y-4">
            {formError && (
              <p role="alert" className="rounded border border-[#fecaca] p-3 text-sm font-semibold text-[#fecaca]">
                {formError}
              </p>
            )}
            <div>
              <label htmlFor={`${id}-email`} className="mb-1 block font-semibold">
                Email address <span aria-hidden="true">*</span>
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  ref={emailRef}
                  id={`${id}-email`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? `${id}-email-err` : undefined}
                  className="field-input sm:flex-1"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="rounded bg-sky-light px-6 py-3 font-semibold text-indigo transition-colors hover:bg-white disabled:opacity-70"
                >
                  {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
                </button>
              </div>
              {errors.email && (
                <p id={`${id}-email-err`} className={errorText}>
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-start gap-3">
                <input
                  ref={optInRef}
                  id={`${id}-optin`}
                  type="checkbox"
                  name="optIn"
                  checked={optIn}
                  onChange={(e) => setOptIn(e.target.checked)}
                  aria-invalid={errors.optIn ? true : undefined}
                  aria-describedby={errors.optIn ? `${id}-optin-err` : undefined}
                  className="mt-1 h-5 w-5 shrink-0"
                />
                <label htmlFor={`${id}-optin`} className="text-sm text-white/90">
                  {CONSENT_TEXT}
                </label>
              </div>
              {errors.optIn && (
                <p id={`${id}-optin-err`} className={errorText}>
                  {errors.optIn}
                </p>
              )}
            </div>

            <Honeypot id={`${id}-website`} value={honeypot} onChange={setHoneypot} />
            {engaged && <Turnstile action="newsletter" onToken={setToken} resetSignal={resetSignal} theme="dark" />}
          </form>
        )}
      </div>
    </section>
  );
}
