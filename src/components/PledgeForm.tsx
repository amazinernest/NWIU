import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Checkbox, Honeypot, SelectField, SubmitButton, TextField } from './Form';
import { data, isDemo, type Participation } from '../lib/data';
import { pledgeText } from '../content/site';
import { countryNames } from '../content/countries';
import { rules } from '../lib/validation';
import { useStartedAt } from '../lib/hooks';
import { useTurnstile } from './Turnstile';

const PARTICIPATION: { value: Participation; label: string; org?: string }[] = [
  { value: 'individual', label: 'As an individual' },
  { value: 'organisation', label: 'On behalf of an organisation', org: 'Name of organisation' },
  { value: 'school', label: 'As a school or educational institution', org: 'Name of school or institution' },
  { value: 'community', label: 'As a community representative', org: 'Name of community' },
];

type Props = {
  tone?: 'dark' | 'light';
  /** full: every field from the Global Declaration. short: name, country and the declaration. */
  variant?: 'full' | 'short';
  onCount?: (n: number) => void;
  hideCount?: boolean;
  /** Replaces the default thank-you message. */
  success?: (info: { name: string; emailSent: boolean; email: string }) => ReactNode;
};

/**
 * The Global Declaration of Support. Only the declaration tick is required. Email is
 * used for a confirmation and joins the newsletter only if the person asks for news.
 * A name is shown publicly only with separate permission.
 */
export function PledgeForm({ tone = 'dark', variant = 'full', onCount, hideCount, success }: Props) {
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [participation, setParticipation] = useState<Participation>('individual');
  const [orgName, setOrgName] = useState('');
  const [showName, setShowName] = useState(false);
  const [newsOptIn, setNewsOptIn] = useState(false);
  const [declare, setDeclare] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();
  const countries = useMemo(countryNames, []);
  const full = variant === 'full';
  const org = PARTICIPATION.find((p) => p.value === participation)?.org;

  useEffect(() => { data.pledgeCount().then(setCount).catch(() => setCount(null)); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const fe: Record<string, string> = {};
    if (!declare) fe.declare = 'Tick the box to confirm your declaration of support.';
    if (email) { const err = rules.email()(email, {}); if (err) fe.email = err; }
    if (!country) fe.country = 'Choose your country. It helps us see where support comes from.';
    if (full && !name.trim()) fe.name = 'Enter your name.';
    else if (showName && !name.trim()) fe.name = 'Enter your name if you would like it shown as a supporter.';
    if (full && !email.trim()) fe.email = 'Enter your email address.';
    setErrors(fe);
    if (Object.keys(fe).length) { setState('error'); setMsg('Please check the form.'); return; }
    setState('busy');
    const res = await data.submitPledge(
      { name, country, email: email || undefined, newsOptIn: newsOptIn && !!email, participation, orgName: org ? orgName : undefined, showName, declare },
      { website: hp, startedAt, turnstileToken },
    );
    if (res.ok) {
      setSent(!!res.data.confirmEmailSent); setState('done');
      if (res.data.count !== null) { setCount(res.data.count); onCount?.(res.data.count); }
    } else if (/already been used/i.test(res.error)) {
      setState('error');
      setMsg('This email address has already made the declaration, so it was not counted twice. Thank you for standing with us! To pledge for someone else, ask them to use their own email address.');
      setErrors({ email: 'Already used for a declaration.' });
    } else { setState('error'); setMsg(res.error); setErrors(res.fieldErrors ?? {}); }
  }

  const countLine = !hideCount && count && count > 0 ? (
    <p className="pledge__count tnum">
      {count.toLocaleString('en-GB')} {count === 1 ? 'person has' : 'people have'} made the declaration{isDemo ? ' in this preview browser' : ''}.
    </p>
  ) : null;

  if (state === 'done') {
    return (
      <div className={`pledge pledge--${tone}`}>
        <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
          {success ? success({ name: name.trim(), emailSent: sent, email }) : (
            <>
              <h3 className="secondary">Thank you for standing with us{name.trim() ? `, ${name.trim()}` : ''}!</h3>
              <p>Your voice matters. Your declaration has been recorded.</p>
              <p><Link className="text-link" to="/stand-with-us">Invite others to stand with us <span className="arrow" aria-hidden="true">→</span></Link></p>
            </>
          )}
        </div>
        {countLine}
      </div>
    );
  }

  return (
    <form className={`pledge pledge--${tone}`} noValidate onSubmit={onSubmit} aria-labelledby="pledge-text">
      <p className="pledge__text" id="pledge-text">{pledgeText}</p>

      <div className="pledge__fields">
        <TextField name="name" label="Full name" optional={!full} autoComplete="name" value={name} error={errors.name}
          onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: '' })); }} maxLength={120} />
        <SelectField name="country" label="Country" value={country} error={errors.country} onChange={(e) => { setCountry(e.target.value); setErrors((x) => ({ ...x, country: '' })); }}>
          <option value="">Choose your country</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </SelectField>
      </div>

      {full && (
        <>
          <TextField name="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} error={errors.email}
            hint="We never add you to a mailing list unless you tick the box below."
            onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: '' })); }}
            onBlur={() => email && setErrors((x) => ({ ...x, email: rules.email()(email, {}) ?? '' }))} />

          <fieldset className="pledge__choices">
            <legend className="field__label">How are you participating?</legend>
            {PARTICIPATION.map((p) => (
              <label key={p.value} className="pledge__radio">
                <input type="radio" name="participation" value={p.value} checked={participation === p.value} onChange={() => setParticipation(p.value)} />
                <span>{p.label}</span>
              </label>
            ))}
          </fieldset>
          {org && <TextField name="orgName" label={org} optional value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={150} />}
        </>
      )}

      <Checkbox name="declare" label={<strong>I support the NWIU public declaration.</strong>} checked={declare} error={errors.declare}
        onChange={(e) => { setDeclare(e.target.checked); setErrors((x) => ({ ...x, declare: '' })); }} />

      {full && (
        <>
          <Checkbox name="showName" label="I agree to my name being publicly displayed as a supporter." hint="Optional. Only tick this if you are 18 or over. Your email is never shown."
            checked={showName} onChange={(e) => setShowName(e.target.checked)} />
          <Checkbox name="newsOptIn" label="Yes, I would like to receive emails from the No Woman Is Ugly Movement about campaigns, events and ways to get involved." hint="Optional. You can unsubscribe at any time."
            checked={newsOptIn} onChange={(e) => setNewsOptIn(e.target.checked)} />
        </>
      )}

      <Honeypot value={hp} onChange={setHp} />
      {captcha}
      {state === 'error' && <div className="notice notice--error" role="alert"><strong>Declaration not recorded</strong>{msg}</div>}
      <SubmitButton busy={state === 'busy'} busyLabel="Recording…" className={tone === 'dark' ? 'btn btn--light' : 'btn btn--primary'}>
        {full ? 'Submit my pledge' : 'Make the declaration'}
      </SubmitButton>
      <p className="small pledge__note">
        {full ? <>Read how we use your details in our <Link className="text-link" to="/privacy">privacy notice</Link>.</>
          : <>Want to add your organisation or show your name? <Link className="text-link" to="/stand-with-us#declare">Use the full form</Link>.</>}
      </p>
      {countLine}
    </form>
  );
}
