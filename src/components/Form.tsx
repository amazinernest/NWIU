import { useEffect, useId, useRef, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';

type Base = { label: string; hint?: ReactNode; error?: string; optional?: boolean; name: string };

function Label({ htmlFor, label, optional }: { htmlFor: string; label: string; optional?: boolean }) {
  return (
    <label className="field__label" htmlFor={htmlFor}>
      {label}
      {optional && <span className="field__optional"> (optional)</span>}
    </label>
  );
}

function Described({ id, hint, error }: { id: string; hint?: ReactNode; error?: string }) {
  return (
    <>
      {hint && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 4.5v4.2M8 10.8v.7" stroke="currentColor" strokeWidth="1.8" /></svg>
          <span>{error}</span>
        </p>
      )}
    </>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) => [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;

export function TextField({ label, hint, error, optional, name, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <Label htmlFor={id} label={label} optional={optional} />
      <Described id={id} hint={hint} error={error} />
      <input id={id} name={name} className="field__input" aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} required={!optional} {...rest} />
    </div>
  );
}

export function TextArea({ label, hint, error, optional, name, maxLength, value, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const len = typeof value === 'string' ? value.length : 0;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <Label htmlFor={id} label={label} optional={optional} />
      <Described id={id} hint={hint} error={error} />
      <textarea id={id} name={name} className="field__input field__textarea" aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} required={!optional} value={value} {...rest} />
      {maxLength && (
        <p className={`field__count tnum${len > maxLength ? ' is-over' : ''}`} aria-live="polite">
          {len.toLocaleString('en-GB')} of {maxLength.toLocaleString('en-GB')} characters
        </p>
      )}
    </div>
  );
}

export function SelectField({ label, hint, error, optional, name, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <Label htmlFor={id} label={label} optional={optional} />
      <Described id={id} hint={hint} error={error} />
      <select id={id} name={name} className="field__input field__select" aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} required={!optional} {...rest}>
        {children}
      </select>
    </div>
  );
}

export function Checkbox({ label, hint, error, name, ...rest }: Omit<Base, 'label'> & { label: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={`check${error ? ' has-error' : ''}`}>
      <input id={id} type="checkbox" name={name} className="check__box" aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} {...rest} />
      <div>
        <label htmlFor={id} className="check__label">{label}</label>
        <Described id={id} hint={hint} error={error} />
      </div>
    </div>
  );
}

/** Honeypot: hidden from people and assistive technology, tempting to bots. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="hp" aria-hidden="true">
      <label>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}

export function SubmitButton({ busy, children, busyLabel = 'Sending…', className = 'btn btn--primary' }: { busy: boolean; children: ReactNode; busyLabel?: string; className?: string }) {
  return (
    <button type="submit" className={`${className} submit`} disabled={busy} aria-disabled={busy}>
      <span className={busy ? 'submit__ghost' : undefined}>{children}</span>
      {busy && <span className="submit__busy">{busyLabel}</span>}
    </button>
  );
}

/** Shown after a failed submit. Takes focus once per attempt (attempt changes), not on every keystroke. */
export function ErrorSummary({ errors, attempt, title = 'Please check the form' }: { errors: Record<string, string>; attempt: number; title?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const list = Object.values(errors);
  const has = list.length > 0;
  useEffect(() => { if (has && attempt) ref.current?.focus(); }, [attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!has) return null;
  return (
    <div className="notice notice--error" role="alert" tabIndex={-1} ref={ref}>
      <strong>{title}</strong>
      <ul className="error-list">{list.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  );
}
