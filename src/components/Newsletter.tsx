import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Checkbox, Honeypot, SubmitButton, TextField } from './Form';
import { data } from '../lib/data';
import { rules } from '../lib/validation';
import { useStartedAt } from '../lib/hooks';
import { useTurnstile } from './Turnstile';

const CONSENT = 'I would like to receive emails about campaigns, education work, events and ways to get involved. I can unsubscribe at any time.';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; consent?: string }>({});
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const em = rules.email()(email, {});
    const next = { email: em ?? undefined, consent: consent ? undefined : 'Tick the box to agree to receive our emails.' };
    setErrors(next);
    if (next.email || next.consent) return;
    setState('busy');
    const res = await data.subscribe(email, CONSENT, { website: hp, startedAt, turnstileToken });
    if (res.ok) { setSent(!!res.data?.confirmEmailSent); setState('done'); }
    else { setState('error'); setMsg(res.error); }
  }

  return (
    <section className="newsletter section band-surface" aria-labelledby="nl-title">
      <div className="wrap newsletter__inner">
        <div>
          <h2 id="nl-title" className="major">Stay Connected</h2>
          <p className="lead newsletter__copy">Receive news about our campaigns, educational initiatives, events and opportunities to get involved.</p>
          <p className="small muted newsletter__privacy">
            About one email a month. We never share your address, and every email has an unsubscribe link.
            Read the <Link to="/privacy">privacy notice</Link>, or <Link to="/newsletter/unsubscribe">unsubscribe here</Link>.
          </p>
        </div>
        {state === 'done' ? (
          <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
            {sent ? (
              <>
                <h3 className="secondary">Check your inbox</h3>
                <p>We have sent a confirmation link to <strong>{email}</strong>. You are not subscribed until you click it.</p>
              </>
            ) : (
              <>
                <h3 className="secondary">You are subscribed</h3>
                <p>Thank you. Our news will come to <strong>{email}</strong>, and every email has an unsubscribe link.</p>
              </>
            )}
          </div>
        ) : (
          <form className="newsletter__form" noValidate onSubmit={onSubmit}>
            <TextField name="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} error={errors.email}
              onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }}
              onBlur={() => email && setErrors((x) => ({ ...x, email: rules.email()(email, {}) ?? undefined }))} />
            <Checkbox name="consent" label={CONSENT} checked={consent} error={errors.consent} onChange={(e) => { setConsent(e.target.checked); setErrors((x) => ({ ...x, consent: undefined })); }} />
            <Honeypot value={hp} onChange={setHp} />
            {captcha}
            {state === 'error' && <div className="notice notice--error" role="alert"><strong>Not subscribed</strong>{msg}</div>}
            <SubmitButton busy={state === 'busy'} busyLabel="Subscribing…">Subscribe</SubmitButton>
          </form>
        )}
      </div>
    </section>
  );
}
