import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from 'react';

interface ShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: (a11y: {
    id: string;
    required?: boolean;
    'aria-required'?: boolean;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    className: string;
  }) => ReactNode;
}

/** Label, hint and error wrapper shared by TextField and TextAreaField. */
function FieldShell({ id, label, error, hint, required, children }: ShellProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
        {required && (
          <>
            <span aria-hidden="true"> *</span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        required,
        'aria-required': required || undefined,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
        className: 'field-input',
      })}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type Common = { id: string; label: string; error?: string; hint?: string; required?: boolean };

export function TextField({
  id,
  label,
  error,
  hint,
  required,
  inputRef,
  ...rest
}: Common & { inputRef?: Ref<HTMLInputElement> } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'required'>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      {(a11y) => <input ref={inputRef} {...rest} {...a11y} />}
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  required,
  inputRef,
  ...rest
}: Common & { inputRef?: Ref<HTMLTextAreaElement> } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'required'>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      {(a11y) => <textarea ref={inputRef} rows={6} {...rest} {...a11y} />}
    </FieldShell>
  );
}
