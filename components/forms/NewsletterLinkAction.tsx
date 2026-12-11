'use client';

import { useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { confirmNewsletter, unsubscribeNewsletter } from '@/lib/api/forms';
import { routes } from '@/lib/utils/routes';

type Kind = 'confirm' | 'unsubscribe';

const copy: Record<Kind, { button: string; working: string; done: string; doneDetail: string }> = {
  confirm: {
    button: 'Confirm my subscription',
    working: 'Confirming…',
    done: 'You’re subscribed. Thank you!',
    doneDetail: 'You’ll now receive training news and course updates from AAEMI.',
  },
  unsubscribe: {
    button: 'Unsubscribe',
    working: 'Unsubscribing…',
    done: 'You’ve been unsubscribed.',
    doneDetail: 'You won’t receive any more newsletters from us. You can subscribe again at any time.',
  },
};

/**
 * Handles the link from a newsletter email. The action runs only when the visitor
 * presses the button, so email security scanners that open links can't trigger it.
 */
export function NewsletterLinkAction({ kind }: { kind: Kind }) {
  const [status, setStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [demo, setDemo] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const text = copy[kind];

  async function run() {
    const token = new URLSearchParams(window.location.search).get('token') ?? '';
    if (!token) {
      setStatus('error');
      setMessage('This link is incomplete. Please use the full link from your email.');
      return;
    }
    setStatus('working');
    const result = kind === 'confirm' ? await confirmNewsletter(token) : await unsubscribeNewsletter(token);
    if (result.ok) {
      setDemo(result.data.demo);
      setStatus('done');
    } else {
      setStatus('error');
      setMessage(result.message);
    }
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  if (status === 'done') {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-[var(--radius-card)] border border-border bg-surface-muted p-6">
        <p className="text-lg font-semibold">{text.done}</p>
        <p className="mt-1 text-muted">
          {demo ? '(Demo mode: the site is not connected to the server yet, so nothing changed.)' : text.doneDetail}
        </p>
        <div className="mt-5">
          <ButtonLink href={routes.courses} variant="secondary">
            Browse courses
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div>
      {status === 'error' && (
        <div ref={resultRef} tabIndex={-1} role="alert" className="mb-6 rounded border-2 border-danger p-4 text-danger">
          <p className="font-semibold">{message}</p>
        </div>
      )}
      <button
        type="button"
        onClick={run}
        disabled={status === 'working'}
        className="rounded bg-primary px-6 py-3 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
      >
        {status === 'working' ? text.working : text.button}
      </button>
    </div>
  );
}
