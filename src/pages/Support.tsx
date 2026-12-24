import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { Photo } from '../components/Photo';
import { data } from '../lib/data';
import { useAsync } from '../lib/hooks';
import { site } from '../content/site';

const currencies = [
  { code: 'GBP', symbol: '£', amounts: [5, 10, 25, 50], live: true },
  { code: 'USD', symbol: '$', amounts: [5, 10, 25, 50], live: false },
  { code: 'EUR', symbol: '€', amounts: [5, 10, 25, 50], live: false },
  { code: 'NGN', symbol: '₦', amounts: [5000, 10000, 25000, 50000], live: false },
] as const;

/**
 * Donation form. Payments stay switched off until the organisation's payment account
 * and fundraising arrangements are confirmed (settings.donationsLive). When live, the
 * form posts to a server function that creates a Stripe Checkout session; card details
 * never touch this site.
 */
export function Support() {
  const [params] = useSearchParams();
  const pre = Number(params.get('amount'));
  const { data: s } = useAsync(() => data.settings());
  const [freq, setFreq] = useState<'one-off' | 'monthly'>('one-off');
  const [cur, setCur] = useState<(typeof currencies)[number]['code']>('GBP');
  const c = currencies.find((x) => x.code === cur)!;
  const [amount, setAmount] = useState<string>([5, 10, 25, 50].includes(pre) ? String(pre) : '25');
  const [other, setOther] = useState('');
  const [err, setErr] = useState<string>();
  const [result, setResult] = useState<null | { amount: string }>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = amount === 'other' ? Number(other) : Number(amount);
    if (!value || value < (cur === 'NGN' ? 500 : 1) || value > (cur === 'NGN' ? 10000000 : 10000)) {
      setErr(`Enter an amount between ${c.symbol}${cur === 'NGN' ? '500' : '1'} and ${c.symbol}${cur === 'NGN' ? '10,000,000' : '10,000'}.`);
      return;
    }
    setErr(undefined);
    setResult({ amount: `${c.symbol}${value.toLocaleString('en-GB')}${freq === 'monthly' ? ' a month' : ''}` });
  }

  return (
    <>
      <Seo title="Support Our Work" description="Help develop educational resources, community programmes, storytelling and campaigns that challenge appearance-based stereotypes." />
      <PageHeader title="Help change how the world sees women and girls." tone="dark"
        standfirst="Your support can help develop educational resources, community programmes, storytelling initiatives and campaigns that challenge appearance-based stereotypes." />
      <section className="section">
        <div className="wrap split">
          <div>
            {result ? (
              <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
                <h2 className="secondary">Thank you for wanting to give {result.amount}.</h2>
                <p>Online donations are not open yet. We are setting up our payment account and fundraising arrangements, and will not take money until they are confirmed. No payment has been taken.</p>
                <p>To be told when giving opens, <Link to="/newsletter">join the newsletter</Link> or write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
                <button type="button" className="text-link" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => setResult(null)}>Change the amount</button>
              </div>
            ) : (
              <form className="donate" noValidate onSubmit={onSubmit} aria-describedby="donate-status">
                {!s?.donationsLive && (
                  <div className="notice" id="donate-status">
                    <strong>Online giving is not open yet</strong>
                    You can try the form, but no payment will be taken until our payment account is confirmed.
                  </div>
                )}
                <fieldset>
                  <legend>How often?</legend>
                  <div className="seg">
                    {(['one-off', 'monthly'] as const).map((f) => (
                      <label key={f}><input type="radio" name="freq" value={f} checked={freq === f} onChange={() => setFreq(f)} /><span>{f === 'one-off' ? 'Give once' : 'Give monthly'}</span></label>
                    ))}
                  </div>
                </fieldset>
                <div className="field" style={{ maxWidth: 260 }}>
                  <label className="field__label" htmlFor="cur">Currency</label>
                  <select id="cur" className="field__input field__select" value={cur} onChange={(e) => { setCur(e.target.value as typeof cur); setAmount(String(currencies.find((x) => x.code === e.target.value)!.amounts[2])); }}>
                    {currencies.map((x) => <option key={x.code} value={x.code}>{x.code}{x.live ? '' : ' (when available)'}</option>)}
                  </select>
                </div>
                <fieldset>
                  <legend>Amount</legend>
                  <div className="amounts">
                    {c.amounts.map((a) => (
                      <label key={a} className="amount"><input type="radio" name="amount" value={a} checked={amount === String(a)} onChange={() => setAmount(String(a))} /><span className="tnum">{c.symbol}{a.toLocaleString('en-GB')}</span></label>
                    ))}
                    <label className="amount"><input type="radio" name="amount" value="other" checked={amount === 'other'} onChange={() => setAmount('other')} /><span>Other amount</span></label>
                  </div>
                </fieldset>
                {amount === 'other' && (
                  <div className={`field${err ? ' has-error' : ''}`} style={{ maxWidth: 260 }}>
                    <label className="field__label" htmlFor="other">Your amount in {cur}</label>
                    {err && <p className="field__error" id="other-err"><span>{err}</span></p>}
                    <input id="other" className="field__input tnum" inputMode="decimal" autoComplete="transaction-amount" value={other} aria-invalid={!!err || undefined} aria-describedby={err ? 'other-err' : undefined} onChange={(e) => setOther(e.target.value.replace(/[^\d.]/g, ''))} />
                  </div>
                )}
                {err && amount !== 'other' && <p className="field__error"><span>{err}</span></p>}
                <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }}>Continue to payment</button>
                <p className="small muted">Payments will be handled by a secure provider; we never see or store card details. You will receive a receipt by email. The movement does not currently claim registered charity status, so gift-aid or tax relief cannot be offered.</p>
              </form>
            )}
          </div>
          <div>
            <Photo slot="supportUs" sizes="(min-width: 1024px) 50vw, 100vw" />
            <dl className="def-list" style={{ marginTop: 32 }}>
              <div><dt>Education</dt><dd>Writing and testing lesson plans and guides with partner schools.</dd></div>
              <div><dt>Storytelling</dt><dd>Moderating stories safely and commissioning honest portrait photography.</dd></div>
              <div><dt>Campaigns</dt><dd>Producing Compliment, Don’t Compare materials and community events.</dd></div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
