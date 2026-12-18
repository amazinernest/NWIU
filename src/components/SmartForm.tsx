import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Checkbox, ErrorSummary, Honeypot, SelectField, SubmitButton, TextArea, TextField } from './Form';
import { data, type EnquiryKind } from '../lib/data';
import { limits, rules, validateFields, type Rule } from '../lib/validation';
import { useStartedAt } from '../lib/hooks';
import { useTurnstile } from './Turnstile';

export type FieldDef = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select' | 'checkbox';
  options?: string[];
  optional?: boolean;
  hint?: ReactNode;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'url' | 'numeric';
  maxLength?: number;
  rows?: number;
  half?: boolean;
};

type Props = {
  kind: EnquiryKind;
  fields: FieldDef[];
  submitLabel: string;
  success: { title: string; body: ReactNode };
  intro?: ReactNode;
};

const draftKey = (k: string) => `nwiu-draft-${k}`;

/**
 * One accessible form engine for every enquiry and registration form:
 * visible labels, validation on blur and on submit, errors beside each field,
 * a summary that takes focus, a busy state, kept drafts and a clear success state.
 */
export function SmartForm({ kind, fields, submitLabel, success, intro }: Props) {
  const all: FieldDef[] = [
    { name: 'name', label: 'Your name', autoComplete: 'name', maxLength: limits.name, half: true },
    { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', inputMode: 'email', half: true, hint: 'We use this only to reply to you.' },
    ...fields,
  ];
  const initial = () => {
    try { const d = sessionStorage.getItem(draftKey(kind)); if (d) return JSON.parse(d) as Record<string, string | boolean>; } catch { /* ignore */ }
    return Object.fromEntries(all.map((f) => [f.name, f.type === 'checkbox' ? false : ''])) as Record<string, string | boolean>;
  };
  const [values, setValues] = useState<Record<string, string | boolean>>(initial);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();

  useEffect(() => { try { sessionStorage.setItem(draftKey(kind), JSON.stringify(values)); } catch { /* ignore */ } }, [values, kind]);

  const schema: Record<string, Rule[]> = {};
  for (const f of all) {
    const list: Rule[] = [];
    if (f.type === 'email') list.push(f.optional ? rules.optionalEmail() : rules.email());
    else if (f.type === 'checkbox') { if (!f.optional) list.push(rules.checked(`Please confirm: ${f.label.toLowerCase()}`)); }
    else if (!f.optional) list.push(rules.required(f.label.toLowerCase().replace(/^your /, 'your ')));
    if (f.maxLength) list.push(rules.max(f.maxLength, f.label));
    schema[f.name] = list;
  }
  schema.privacy = [rules.checked('Please confirm you have read the privacy notice.')];

  const set = (name: string, v: string | boolean) => {
    setValues((s) => ({ ...s, [name]: v }));
    if (errors[name]) setErrors((e) => { const n = { ...e }; delete n[name]; return n; });
  };
  const blur = (name: string) => {
    const e = validateFields({ [name]: values[name] }, { [name]: schema[name] });
    setErrors((prev) => { const n = { ...prev }; if (e[name]) n[name] = e[name]; else delete n[name]; return n; });
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setServerError(null);
    const errs = validateFields({ ...values, privacy }, schema);
    setErrors(errs);
    setAttempt((a) => a + 1);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const fieldsOut = Object.fromEntries(fields.map((f) => [f.label, typeof values[f.name] === 'boolean' ? (values[f.name] ? 'Yes' : 'No') : String(values[f.name] ?? '')]));
    const res = await data.submitEnquiry(kind, { name: String(values.name), email: String(values.email), fields: fieldsOut }, { website: hp, startedAt, turnstileToken });
    setBusy(false);
    if (res.ok) {
      setDone(true);
      try { sessionStorage.removeItem(draftKey(kind)); } catch { /* ignore */ }
    } else {
      setServerError(res.error);
      if (res.fieldErrors) setErrors(res.fieldErrors);
    }
  }

  if (done) {
    return (
      <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
        <h2 className="secondary">{success.title}</h2>
        <div className="form-success__body">{success.body}</div>
        <Link to="/" className="text-link">Back to the homepage <span className="arrow" aria-hidden="true">→</span></Link>
      </div>
    );
  }

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      {intro}
      <ErrorSummary errors={errors} attempt={attempt} />
      {serverError && <div className="notice notice--error" role="alert"><strong>Not sent</strong>{serverError}</div>}
      <div className="form__grid">
        {all.map((f) => {
          const common = { name: f.name, label: f.label, hint: f.hint, error: errors[f.name], optional: f.optional };
          const cls = f.half ? 'form__half' : 'form__full';
          if (f.type === 'textarea')
            return <div className={cls} key={f.name}><TextArea {...common} rows={f.rows ?? 6} maxLength={f.maxLength} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} onBlur={() => blur(f.name)} /></div>;
          if (f.type === 'select')
            return (
              <div className={cls} key={f.name}>
                <SelectField {...common} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} onBlur={() => blur(f.name)}>
                  <option value="">Choose one</option>
                  {f.options?.map((o) => <option key={o}>{o}</option>)}
                </SelectField>
              </div>
            );
          if (f.type === 'checkbox')
            return <div className={cls} key={f.name}><Checkbox name={f.name} label={f.label} hint={f.hint} error={errors[f.name]} checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} /></div>;
          return (
            <div className={cls} key={f.name}>
              <TextField {...common} type={f.type ?? 'text'} autoComplete={f.autoComplete} inputMode={f.inputMode} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} onBlur={() => blur(f.name)} />
            </div>
          );
        })}
        <div className="form__full">
          <Checkbox
            name="privacy"
            checked={privacy}
            onChange={(e) => { setPrivacy(e.target.checked); if (errors.privacy) setErrors((x) => { const n = { ...x }; delete n.privacy; return n; }); }}
            error={errors.privacy}
            label={<>I have read the <Link to="/privacy">privacy notice</Link> and understand how my details will be used.</>}
          />
        </div>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {captcha}
      <SubmitButton busy={busy}>{submitLabel}</SubmitButton>
    </form>
  );
}
