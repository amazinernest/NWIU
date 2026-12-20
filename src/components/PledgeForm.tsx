import { useEffect, useState, type FormEvent } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { Checkbox, Honeypot, SubmitButton, TextField } from './Form';
import { data, isDemo } from '../lib/data';
import { pledgeText } from '../content/site';
import { rules } from '../lib/validation';
import { useStartedAt } from '../lib/hooks';
import { useTurnstile } from './Turnstile';

/**
 * A private pledge. Nothing is required except the pledge itself; email is asked
 * for only if the visitor chooses to hear from us. The count shown is read from
 * stored submissions and is hidden until there is at least one.
 */
export function PledgeForm({ tone = 'dark', onCount, hideCount, after }: { tone?: 'dark' | 'light'; onCount?: (n: number) => void; hideCount?: boolean; after?: React.ReactNode }) {
  const [firstName, setFirstName] = useState('');
  const [country, setCountry] = useState('');
  const [optIn, setOptIn] = useState(false);
  const [email, setEmail] = useState('');
  const [emailErr, setEmailErr] = useState<string>();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();

  useEffect(() => { data.pledgeCount().then(setCount).catch(() => setCount(null)); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (optIn) {
      const err = rules.email()(email, {});
      setEmailErr(err ?? undefined);
      if (err) return;
    }
    setState('busy');
    const res = await data.submitPledge({ firstName, country, email: optIn ? email : undefined, emailOptIn: optIn }, { website: hp, startedAt, turnstileToken });
    if (res.ok) { setSent(!!res.data.confirmEmailSent); setState('done'); if (res.data.count !== null) { setCount(res.data.count); onCount?.(res.data.count); } }
    else { setState('error'); setMsg(res.error); }
  }

  const countLine = !hideCount && count && count > 0 ? (
    <p className="pledge__count tnum">
      {count.toLocaleString('en-GB')} {count === 1 ? 'person has' : 'people have'} taken the pledge{isDemo ? ' in this preview browser' : ''}.
    </p>
  ) : null;

  if (state === 'done') {
    return (
      <div className={`pledge pledge--${tone}`}>
        <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
          <h3 className="secondary">Thank you{firstName ? `, ${firstName}` : ''}.</h3>
          <p>Your pledge is recorded. The next time you hear a comparison, you know what to say instead.</p>
          {optIn && <p>{sent ? `We have sent a confirmation link to ${email}.` : `Our news will come to ${email}.`}</p>}
          {after ?? <p><Link className="text-link" to="/share-your-story">Share your own story <span className="arrow" aria-hidden="true">→</span></Link></p>}
        </div>
        {countLine}
      </div>
    );
  }

  return (
    <form className={`pledge pledge--${tone}`} noValidate onSubmit={onSubmit} aria-labelledby="pledge-text">
      <p className="pledge__text" id="pledge-text">{pledgeText}</p>
      <div className="pledge__fields">
        <TextField name="firstName" label="First name" optional autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={80} />
        <TextField name="country" label="Country" optional autoComplete="country-name" value={country} onChange={(e) => setCountry(e.target.value)} maxLength={60} />
      </div>
      <p className="small pledge__note">Both are optional and never shown publicly.</p>
      <Checkbox name="optIn" label="Email me about campaigns and ways to get involved." hint="Optional. Your pledge counts either way." checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
      {optIn && (
        <TextField name="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} error={emailErr}
          onChange={(e) => { setEmail(e.target.value); setEmailErr(undefined); }} onBlur={() => email && setEmailErr(rules.email()(email, {}) ?? undefined)} />
      )}
      <Honeypot value={hp} onChange={setHp} />
      {captcha}
      {state === 'error' && <div className="notice notice--error" role="alert"><strong>Pledge not recorded</strong>{msg}</div>}
      <SubmitButton busy={state === 'busy'} busyLabel="Recording…" className={tone === 'dark' ? 'btn btn--light' : 'btn btn--primary'}>Take the Pledge</SubmitButton>
      {countLine}
    </form>
  );
}
