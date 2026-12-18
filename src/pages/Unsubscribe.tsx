import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { SubmitButton, TextField } from '../components/Form';
import { Newsletter } from '../components/Newsletter';
import { data } from '../lib/data';
import { rules } from '../lib/validation';

export function NewsletterPage() {
  return (
    <>
      <Seo title="Newsletter" description="Sign up for news about campaigns, education work, events and ways to get involved." />
      <PageHeader title="The newsletter" standfirst="One email a month, at most, about what the movement is doing and how to take part." />
      <Newsletter />
    </>
  );
}

export function Unsubscribe() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState<string>();
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const m = rules.email()(email, {});
    setErr(m ?? undefined);
    if (m) return;
    setState('busy');
    await data.unsubscribe(email);
    setState('done');
  }
  return (
    <>
      <Seo title="Unsubscribe" description="Stop receiving emails from the No Woman Is Ugly Movement." noindex />
      <PageHeader title="Unsubscribe" standfirst="Enter the address you signed up with and we will stop sending you emails." />
      <section className="section--tight">
        <div className="wrap">
          {state === 'done' ? (
            <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
              <h2 className="secondary">Done.</h2>
              <p>If {email} was on our list, it has been removed and you will receive no more newsletters. Thank you for having been part of it.</p>
              <Link to="/" className="text-link">Back to the homepage <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          ) : (
            <form className="form" noValidate onSubmit={onSubmit} style={{ maxWidth: 480 }}>
              <TextField name="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} error={err} onChange={(e) => { setEmail(e.target.value); setErr(undefined); }} />
              <SubmitButton busy={state === 'busy'} busyLabel="Unsubscribing…">Unsubscribe</SubmitButton>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

export function NewsletterConfirm() {
  const [params] = useSearchParams();
  const [state, setState] = useState<'busy' | 'ok' | 'fail'>('busy');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    data.confirmSubscription(params.get('token') ?? '').then((r) => { if (r.ok) setState('ok'); else { setState('fail'); setMsg(r.error); } });
  }, [params]);
  return (
    <>
      <Seo title="Confirm your subscription" noindex />
      <PageHeader title={state === 'ok' ? 'You are subscribed.' : state === 'fail' ? 'That link did not work.' : 'Confirming…'}
        standfirst={state === 'ok' ? 'Thank you. The next newsletter will come to your inbox. Every email has an unsubscribe link.' : state === 'fail' ? `${msg} You can sign up again below.` : undefined} />
      {state === 'fail' && <Newsletter />}
      {state === 'ok' && <div className="wrap section--tight"><Link to="/" className="text-link">Back to the homepage <span className="arrow" aria-hidden="true">→</span></Link></div>}
    </>
  );
}
