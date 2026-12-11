'use client';

import { useRef, useState, type FormEvent } from 'react';
import { submitEnquiry } from '@/lib/api/forms';
import { siteConfig } from '@/lib/site-config';
import { isFilled, isValidEmail, isValidPhone } from '@/lib/utils/validation';
import { TextAreaField, TextField } from './Field';
import { Honeypot } from './Honeypot';
import { isTurnstileEnabled, Turnstile } from './Turnstile';

interface Values {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  enquiry: string;
}
type FieldName = keyof Values;
type Errors = Partial<Record<FieldName, string>>;

const empty: Values = { firstName: '', lastName: '', company: '', email: '', phone: '', enquiry: '' };
const ORDER: FieldName[] = ['firstName', 'lastName', 'company', 'email', 'phone', 'enquiry'];

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!isFilled(v.firstName)) e.firstName = 'Enter your first name.';
  if (!isFilled(v.lastName)) e.lastName = 'Enter your last name.';
  if (!isValidEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.';
  if (!isValidPhone(v.phone)) e.phone = 'Enter a valid phone number, including the country code if outside Australia.';
  if (!isFilled(v.enquiry)) e.enquiry = 'Tell us how we can help.';
  else if (v.enquiry.length > 5000) e.enquiry = 'Please keep your enquiry under 5,000 characters.';
  return e;
}

/** Enquiry form: First name*, Last name*, Company, Email*, Phone*, Enquiry*. Posts to the forms API. */
export function ContactForm() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [demo, setDemo] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const alertRef = useRef<HTMLParagraphElement>(null);

  const set = (key: FieldName) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value }));

  function focusFirstInvalid(errs: Errors) {
    // Field ids match field names, so focus by id.
    const first = ORDER.find((k) => errs[k]);
    if (first) document.getElementById(first)?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length) {
      focusFirstInvalid(next);
      return;
    }
    if (isTurnstileEnabled() && !token) {
      setFormError('Please complete the security check below, then send your enquiry again.');
      requestAnimationFrame(() => alertRef.current?.focus());
      return;
    }

    setStatus('submitting');
    const result = await submitEnquiry({ ...values, website: honeypot, turnstileToken: token });

    if (result.ok) {
      setDemo(result.data.demo);
      setStatus('success');
      setValues(empty);
      return;
    }

    // Tokens are single-use: get a fresh one for the next attempt.
    setResetSignal((n) => n + 1);
    setStatus('idle');
    const serverFields = (result.fields ?? {}) as Errors;
    if (Object.keys(serverFields).length) {
      setErrors(serverFields);
      focusFirstInvalid(serverFields);
    } else {
      setFormError(
        result.code === 'rate_limited'
          ? 'You’ve sent several enquiries in a short time. Please wait a few minutes and try again.'
          : result.message,
      );
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="rounded-[var(--radius-card)] border border-border bg-surface-muted p-6">
        <p className="text-lg font-semibold">Thank you. Your enquiry has been received.</p>
        <p className="mt-1 text-muted">
          {demo
            ? '(Demo mode: the form is not connected to the server yet, so nothing was sent.)'
            : 'We’ll reply by email as soon as we can.'}
        </p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-4 font-semibold underline underline-offset-4">
          Send another enquiry
        </button>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;
  return (
    <form noValidate onSubmit={onSubmit} className="relative space-y-5" aria-describedby="contact-tz-note">
      {errorCount > 0 && (
        <p role="alert" className="rounded border-2 border-danger p-3 font-semibold text-danger">
          Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} below.
        </p>
      )}
      {formError && (
        <p ref={alertRef} tabIndex={-1} role="alert" className="rounded border-2 border-danger p-3 font-semibold text-danger">
          {formError}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="firstName" label="First name" required autoComplete="given-name" value={values.firstName} onChange={set('firstName')} error={errors.firstName} />
        <TextField id="lastName" label="Last name" required autoComplete="family-name" value={values.lastName} onChange={set('lastName')} error={errors.lastName} />
      </div>

      <TextField id="company" label="Company" autoComplete="organization" value={values.company} onChange={set('company')} error={errors.company} />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="email" label="Email" type="email" required autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <TextField id="phone" label="Phone" type="tel" required autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} />
      </div>

      <TextAreaField id="enquiry" label="Enquiry" required maxLength={5000} value={values.enquiry} onChange={set('enquiry')} error={errors.enquiry} />

      <Honeypot id="contact-website" value={honeypot} onChange={setHoneypot} />

      <p id="contact-tz-note" className="text-sm text-muted">
        {siteConfig.contact.timeZoneNote}
      </p>

      <Turnstile action="contact" onToken={setToken} resetSignal={resetSignal} theme="light" />

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="rounded bg-primary px-6 py-3 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
      >
        {status === 'submitting' ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  );
}
