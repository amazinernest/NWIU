import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { Checkbox, ErrorSummary, Honeypot, SubmitButton, TextArea, TextField } from '../components/Form';
import { data } from '../lib/data';
import { limits, rules, validateFields, type Rule } from '../lib/validation';
import { useStartedAt } from '../lib/hooks';
import { useTurnstile } from '../components/Turnstile';
import { site, storyThemes, type StoryTheme } from '../content/site';

const DRAFT = 'nwiu-draft-story';
type V = { displayName: string; email: string; country: string; title: string; story: string; consentStory: boolean; consentPhoto: boolean; privacyAck: boolean; ageConfirmed: boolean };
const empty: V = { displayName: '', email: '', country: '', title: '', story: '', consentStory: false, consentPhoto: false, privacyAck: false, ageConfirmed: false };

const schema: Record<string, Rule[]> = {
  displayName: [rules.required('the name you would like shown'), rules.max(limits.name, 'Display name')],
  email: [rules.email()],
  country: [rules.max(limits.country, 'Country')],
  title: [rules.required('a title for your story'), rules.max(limits.title, 'Title')],
  story: [rules.required('your story'), rules.min(limits.minStory, 'Your story'), rules.max(limits.story, 'Your story')],
  ageConfirmed: [rules.checked('Please confirm you are 18 or over. See below for how younger people can take part.')],
  consentStory: [rules.checked('We need your permission to publish your story. Without it, we cannot consider it for the collection.')],
  privacyAck: [rules.checked('Please confirm you have read the privacy notice.')],
};

export function ShareStory() {
  const [v, setV] = useState<V>(() => { try { return { ...empty, ...JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') }; } catch { return empty; } });
  const [themes, setThemes] = useState<StoryTheme[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoErr, setPhotoErr] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();

  useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify(v)); } catch { /* ignore */ } }, [v]);

  const set = <K extends keyof V>(k: K, val: V[K]) => { setV((s) => ({ ...s, [k]: val })); if (errors[k]) setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const blur = (k: keyof V) => { const e = validateFields({ [k]: v[k] }, { [k]: schema[k] ?? [] }); setErrors((p) => { const n = { ...p }; if (e[k]) n[k] = e[k]; else delete n[k]; return n; }); };

  function pickPhoto(f: File | null) {
    setPhotoErr(undefined);
    if (!f) { setPhoto(null); return; }
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setPhotoErr('Choose a JPG, PNG or WebP image.'); return; }
    if (f.size > limits.photoBytes) { setPhotoErr('That photo is larger than 8 MB. Choose a smaller one.'); return; }
    setPhoto(f);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    const errs = validateFields(v as unknown as Record<string, string | boolean>, schema);
    if (photoErr) errs.photo = photoErr;
    setErrors(errs); setAttempt((a) => a + 1);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await data.submitStory({ ...v, themes, photo }, { website: hp, startedAt, turnstileToken });
    setBusy(false);
    if (res.ok) { setDone(true); try { sessionStorage.removeItem(DRAFT); } catch { /* ignore */ } }
    else { setServerError(res.error); if (res.fieldErrors) setErrors(res.fieldErrors); }
  }

  return (
    <>
      <Seo title="Share Your Story" description="Write about a moment that changed how you saw yourself or other women. Every story is read by a person and published only with your permission." />
      <PageHeader title="Share Your Story" standfirst="Write about a moment that changed how you saw yourself, or how you see other women. Short or long, polished or plain: what matters is that it is yours." />
      <section className="section--tight" aria-label="Story form">
        <div className="wrap split">
          <aside className="prose small" aria-label="Before you start">
            <h2 className="secondary" style={{ marginTop: 0 }}>Before you start</h2>
            <ul>
              <li>A person reads every story. We may suggest small edits and will check them with you before anything is published.</li>
              <li>Your email address is never published or shared.</li>
              <li>A photograph is optional. If you add one, you decide separately whether we may publish it.</li>
              <li>Leave out details that could identify other people, schools or exact addresses.</li>
              <li>You can ask us to remove your story at any time.</li>
            </ul>
            <p><Link to="/share-your-story/guidelines">Read the full story guidelines</Link></p>
            <h2 className="secondary">Under 18?</h2>
            <p>For now we can accept stories only from adults. We are preparing a separate, moderated way for young people to take part with a parent or guardian’s consent. A parent, guardian or teacher can write to <a href={`mailto:${site.email}`}>{site.email}</a> to be told when it opens.</p>
          </aside>
          {done ? (
            <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
              <h2 className="secondary">Thank you for trusting us with your story.</h2>
              <p>It has reached our moderators and is not public. We will email you before anything is published, usually within two weeks.</p>
              <p>If you change your mind, write to <a href={`mailto:${site.email}`}>{site.email}</a> and we will delete it.</p>
              <Link to="/beautiful-faces" className="text-link">Visit Beautiful Faces <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          ) : (
            <form className="form" noValidate onSubmit={onSubmit}>
              <ErrorSummary errors={errors} attempt={attempt} />
              {serverError && <div className="notice notice--error" role="alert"><strong>Your story was not sent</strong>{serverError} Your words are still here.</div>}
              <div className="form__grid">
                <div className="form__half"><TextField name="displayName" label="Display name" hint="Your first name or the name you would like shown." autoComplete="given-name" value={v.displayName} error={errors.displayName} onChange={(e) => set('displayName', e.target.value)} onBlur={() => blur('displayName')} /></div>
                <div className="form__half"><TextField name="email" label="Email address" type="email" inputMode="email" autoComplete="email" hint="Private. Only our moderators see it." value={v.email} error={errors.email} onChange={(e) => set('email', e.target.value)} onBlur={() => blur('email')} /></div>
                <div className="form__half"><TextField name="country" label="Country" optional autoComplete="country-name" hint="Shown with your story only if you fill it in." value={v.country} error={errors.country} onChange={(e) => set('country', e.target.value)} /></div>
                <div className="form__full"><TextField name="title" label="Story title" maxLength={limits.title + 20} value={v.title} error={errors.title} onChange={(e) => set('title', e.target.value)} onBlur={() => blur('title')} /></div>
                <div className="form__full"><TextArea name="story" label="Your story" rows={12} maxLength={limits.story} hint={`At least ${limits.minStory} characters. Write it the way you would tell it to a friend.`} value={v.story} error={errors.story} onChange={(e) => set('story', e.target.value)} onBlur={() => blur('story')} /></div>
                <fieldset className="form__full">
                  <legend>Themes <span className="field__optional">(optional)</span></legend>
                  <p className="field__hint" style={{ marginBottom: 8 }}>Choose any that fit. They help readers find your story.</p>
                  <div className="themes-pick">
                    {storyThemes.map((t) => (
                      <label key={t}><input type="checkbox" checked={themes.includes(t)} onChange={(e) => setThemes((x) => e.target.checked ? [...x, t] : x.filter((y) => y !== t))} />{t}</label>
                    ))}
                  </div>
                </fieldset>
                <div className="form__full">
                  <div className={`field${errors.photo || photoErr ? ' has-error' : ''}`}>
                    <label className="field__label" htmlFor="photo">Photograph <span className="field__optional">(optional)</span></label>
                    <p className="field__hint" id="photo-hint">JPG, PNG or WebP, up to 8 MB. Stored privately until a moderator reviews it.</p>
                    {(errors.photo || photoErr) && <p className="field__error" id="photo-error"><span>{errors.photo || photoErr}</span></p>}
                    <div className="file-drop">
                      <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby={`photo-hint${photoErr ? ' photo-error' : ''}`} onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)} />
                      {photo && <p className="small">Selected: {photo.name} <button type="button" className="text-link" style={{ background: 'none', border: 0, minHeight: 0 }} onClick={() => { setPhoto(null); set('consentPhoto', false); }}>Remove</button></p>}
                    </div>
                  </div>
                </div>
                <div className="form__full"><Checkbox name="ageConfirmed" label="I am 18 or over." checked={v.ageConfirmed} error={errors.ageConfirmed} onChange={(e) => set('ageConfirmed', e.target.checked)} /></div>
                <div className="form__full"><Checkbox name="consentStory" label="I give the No Woman Is Ugly Movement permission to publish my story, with my display name, on its website and channels. I can withdraw this at any time." checked={v.consentStory} error={errors.consentStory} onChange={(e) => set('consentStory', e.target.checked)} /></div>
                {photo && <div className="form__full"><Checkbox name="consentPhoto" label="I also give permission to publish my photograph with my story. I took it, or I have the right to share it, and anyone else in it has agreed." hint="Leave this unticked and we will publish your story without the photo." checked={v.consentPhoto} onChange={(e) => set('consentPhoto', e.target.checked)} /></div>}
                <div className="form__full"><Checkbox name="privacyAck" label={<>I have read the <Link to="/privacy">privacy notice</Link>.</>} checked={v.privacyAck} error={errors.privacyAck} onChange={(e) => set('privacyAck', e.target.checked)} /></div>
              </div>
              <Honeypot value={hp} onChange={setHp} />
              {captcha}
              <SubmitButton busy={busy}>Send my story</SubmitButton>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

export function StoryGuidelines() {
  return (
    <>
      <Seo title="Story Submission Guidelines" description="How we read, edit, publish and protect the stories shared with the No Woman Is Ugly Movement." />
      <PageHeader back={{ to: '/share-your-story', label: 'Share Your Story' }} title="How we look after your story" standfirst="What happens after you press send, what we will and will not publish, and how to change your mind." />
      <section className="section--tight">
        <div className="wrap legal prose">
          <h2>Who can submit</h2>
          <p>Adults aged 18 and over. A separate process for younger contributors, with guardian consent and safeguarding review, is being prepared.</p>
          <h2>What happens next</h2>
          <ol>
            <li>Your story arrives in a private area that only trained moderators can open.</li>
            <li>A moderator reads it, usually within two weeks.</li>
            <li>If we would like to publish it, we email you with any suggested edits. Nothing is published until you agree.</li>
            <li>When it is published, it shows your display name and, only if you gave it, your country.</li>
          </ol>
          <h2>What we will not publish</h2>
          <ul>
            <li>Full names of other people, names of schools or workplaces, or addresses.</li>
            <li>Anything that could put you or someone else at risk.</li>
            <li>Content that attacks or ranks other women, including comparisons.</li>
            <li>Photographs that you do not have the right to share, or that show other people without their agreement.</li>
          </ul>
          <h2>Your choices</h2>
          <p>Permission to publish your story and permission to publish your photograph are separate. You can give one without the other, and you can withdraw either at any time by writing to <a href={`mailto:${site.email}`}>{site.email}</a> or using the <Link to="/contact?topic=removal">removal request form</Link>.</p>
          <h2>If your story describes harm</h2>
          <p>Some stories describe bullying, abuse or distress. If you tell us that you or someone else is in danger, we will follow our <Link to="/safeguarding">safeguarding approach</Link>. If you need urgent help, contact your local emergency services.</p>
          <div className="actions"><Link to="/share-your-story" className="btn btn--primary">Share Your Story</Link></div>
        </div>
      </section>
    </>
  );
}
