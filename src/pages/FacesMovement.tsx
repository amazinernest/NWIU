import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, LoadError, PageHeader, ShareLinks } from '../components/Bits';
import { Checkbox, ErrorSummary, Honeypot, SelectField, SubmitButton, TextArea, TextField } from '../components/Form';
import { data, FACE_VALUES, type FaceInput, type PublicFace, type YouthInput } from '../lib/data';
import { formatDate, useAsync, useStartedAt } from '../lib/hooks';
import { isEmail } from '../lib/validation';
import { useTurnstile } from '../components/Turnstile';
import { countryNames } from '../content/countries';
import { site } from '../content/site';
import { NotFound } from './NotFound';

const PHOTO_MAX = 5 * 1024 * 1024;

/** Scrolls to #join, #gallery or #withdraw when the page opens with that hash. */
function useHashScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    return () => clearTimeout(t);
  }, [hash]);
}

// ---------------------------------------------------------------- page

export function FacesOfTheMovement() {
  useHashScroll();
  const gallery = useAsync(() => data.faces.gallery());
  return (
    <>
      <Seo title="Faces of the Movement" description="Every face represents a voice. Every voice represents a value. Meet the people who stand with the No Woman Is Ugly Movement, and become a face of the movement yourself." />
      <PageHeader title={<>Faces of the Movement</>} standfirst={<span className="italic-serif faces-hero__line">Every Face Represents a Voice. Every Voice Represents a Value.</span>}>
        <div className="faces-hero__text prose">
          <p>We welcome individuals who identify with the vision and values of No Woman Is Ugly Movement to stand with us, share their stories and become visible supporters of a world where women and girls are valued beyond physical appearance.</p>
          <p>By sharing your photograph, personal statement and the values you stand for, you can help demonstrate that respect, dignity, confidence and inclusion should never be determined by physical appearance.</p>
          <p className="faces-hero__call"><strong>Lend your support. Lend your face. Be the face of the movement.</strong></p>
        </div>
        <div className="actions">
          <a href="#join" className="btn btn--primary">Become a Face of the Movement</a>
          <a href="#gallery" className="text-link">Meet the faces <span className="arrow" aria-hidden="true">→</span></a>
        </div>
      </PageHeader>

      <section className="section--tight" id="gallery" aria-labelledby="gallery-title">
        <div className="wrap">
          <h2 className="major" id="gallery-title">Meet the Faces of the Movement</h2>
          <p className="lead muted" style={{ maxWidth: '60ch' }}>Real people who have lent their face and their voice to a world where no woman is judged by how she looks.</p>
          {gallery.data?.find((f) => f.spotlight) && <SpotlightCard face={gallery.data.find((f) => f.spotlight)!} />}
          {gallery.loading ? <Loading label="Loading the faces" /> : gallery.error ? <LoadError onRetry={gallery.reload} /> : <Gallery faces={gallery.data ?? []} />}
          {(gallery.data?.length ?? 0) > 0 && <p style={{ marginTop: 24 }}><Link to="/faces-of-the-movement/wall" className="text-link">See everyone on the Global Wall <span className="arrow" aria-hidden="true">→</span></Link></p>}
        </div>
      </section>

      <section className="section band-surface" id="join" aria-labelledby="join-title">
        <div className="wrap split">
          <aside className="prose small" aria-label="Before you apply">
            <h2 className="major" id="join-title" style={{ marginTop: 0 }}>Become a Face of the Movement</h2>
            <p>For adults aged 18 and over. Under 18? Visit <Link to="/young-voices">Young Voices of the Movement</Link>.</p>
            <ul>
              <li>A member of our team reviews every application. Nothing is published automatically.</li>
              <li>Your photograph is stored privately until your profile is approved.</li>
              <li>Your full name, email address and social details are never shown publicly.</li>
              <li>You choose each use separately: website, social media, print and video.</li>
              <li>Profiles are reviewed every six months, and you can withdraw at any time.</li>
            </ul>
            <p>Questions? Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
          </aside>
          <FaceForm />
        </div>
      </section>

      <section className="section--tight" id="withdraw" aria-labelledby="withdraw-title">
        <div className="wrap split">
          <div className="prose small">
            <h2 className="secondary" id="withdraw-title" style={{ marginTop: 0 }}>Remove a profile or contribution</h2>
            <p>Changed your mind? Ask us to take down your Face of the Movement profile, or a Young Voices contribution you gave permission for. We act on every request and confirm by email.</p>
          </div>
          <WithdrawForm />
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------- gallery

type Sort = 'featured' | 'recent';

function Gallery({ faces }: { faces: PublicFace[] }) {
  const [country, setCountry] = useState('');
  const [profession, setProfession] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('featured');
  const countries = useMemo(() => [...new Set(faces.map((f) => f.country))].sort(), [faces]);
  const professions = useMemo(() => [...new Set(faces.map((f) => f.profession))].sort((a, b) => a.localeCompare(b)), [faces]);
  const shown = useMemo(() => {
    const list = faces.filter((f) => (!country || f.country === country) && (!profession || f.profession === profession) && (!featuredOnly || f.featured));
    return [...list].sort((a, b) => sort === 'featured' && a.featured !== b.featured ? (a.featured ? -1 : 1) : (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
  }, [faces, country, profession, featuredOnly, sort]);

  if (!faces.length) return (
    <div className="empty faces-empty">
      <h3 className="secondary">The first faces are on their way.</h3>
      <p>Applications are being reviewed now. Yours could be one of the first profiles in this gallery.</p>
      <div className="actions"><a href="#join" className="btn btn--primary">Become a Face of the Movement</a></div>
    </div>
  );

  return (
    <>
      <div className="faces-filters" role="group" aria-label="Filter the faces">
        <label>Country
          <select className="field__input field__select" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">All countries</option>{countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Profession
          <select className="field__input field__select" value={profession} onChange={(e) => setProfession(e.target.value)}>
            <option value="">All professions</option>{professions.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>Order
          <select className="field__input field__select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="featured">Featured first</option><option value="recent">Most recent</option>
          </select>
        </label>
        <label className="faces-filters__check"><input type="checkbox" checked={featuredOnly} onChange={(e) => setFeaturedOnly(e.target.checked)} /> Featured supporters only</label>
      </div>
      <p className="visually-hidden" role="status">{shown.length} {shown.length === 1 ? 'profile' : 'profiles'} shown</p>
      {shown.length ? (
        <ul className="faces-grid">
          {shown.map((f) => <li key={f.id}><FaceCard face={f} /></li>)}
        </ul>
      ) : (
        <div className="empty"><p>No profiles match these filters yet.</p><button type="button" className="text-link" style={{ background: 'none', border: 0 }} onClick={() => { setCountry(''); setProfession(''); setFeaturedOnly(false); }}>Show everyone</button></div>
      )}
    </>
  );
}

function FaceCard({ face }: { face: PublicFace }) {
  return (
    <article className="face-card">
      <div className="face-card__media">
        <img src={face.photoUrl} alt={`${face.displayName}, ${face.profession}`} loading="lazy" width={600} height={750} />
        {face.spotlight ? <span className="face-card__badge face-card__badge--week">Supporter of the Week</span> : face.featured && <span className="face-card__badge">Featured</span>}
      </div>
      <h3 className="face-card__name"><Link to={`/faces-of-the-movement/${face.id}`} className="face-card__link">{face.displayName}</Link></h3>
      <p className="face-card__who">{face.profession} · {face.country}</p>
      <blockquote className="face-card__quote">“{face.statement}”</blockquote>
      {face.featured && face.publishedAt && <p className="small muted">Featured since {formatDate(face.publishedAt, { month: 'long', year: 'numeric' })}</p>}
    </article>
  );
}

export function FaceProfile() {
  const { id = '' } = useParams();
  const { data: faces, loading } = useAsync(() => data.faces.gallery());
  if (loading) return <div className="wrap section"><Loading label="Loading the profile" /></div>;
  const face = faces?.find((f) => f.id === id);
  if (!face) return <NotFound />;
  return (
    <>
      <Seo title={`${face.displayName}, Face of the Movement`} description={face.statement} />
      <article>
        <header className="page-header band-surface">
          <div className="wrap split">
            <div>
              <nav aria-label="Breadcrumb" className="crumb"><Link to="/faces-of-the-movement#gallery" className="crumb__link"><span aria-hidden="true">←</span> Faces of the Movement</Link></nav>
              <p className="small face-profile__label">Face of the Movement</p>
              <h1 id="page-title" tabIndex={-1} className="major">{face.displayName}</h1>
              <p className="lead" style={{ marginTop: 12 }}>{face.profession}<br />{face.city ? `${face.city}, ` : ''}{face.country}</p>
              <blockquote className="pull face-profile__quote">“{face.statement}”</blockquote>
              {face.valuesRepresented?.length > 0 && (
                <>
                  <h2 className="small face-profile__label">The values I stand for</h2>
                  <ul className="face-values">{face.valuesRepresented.map((v) => <li key={v}>{v}</li>)}</ul>
                </>
              )}
              {face.featured && <p className="small muted">Featured supporter since {formatDate(face.publishedAt)}.</p>}
            </div>
            <img src={face.photoUrl} alt={`${face.displayName}, ${face.profession}`} width={900} height={1125} className="face-profile__photo" />
          </div>
        </header>
        <div className="wrap section--tight">
          {face.spotlight && <p className="spotlight__label" style={{ marginBottom: 16 }}>Supporter of the Week</p>}
          {youtubeEmbed(face.videoUrl) && (
            <section className="face-video" aria-labelledby="fv-title">
              <h2 id="fv-title" className="secondary">In {face.displayName}’s words</h2>
              <div className="face-video__frame"><iframe src={youtubeEmbed(face.videoUrl)!} title={`Video testimonial from ${face.displayName}`} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
            </section>
          )}
          <ShareLinks title={`${face.displayName} is a Face of the Movement`} path={`/faces-of-the-movement/${face.id}`} />
          <GraphicMaker face={face} />
          <InviteFriend />
          <p className="small muted" style={{ marginTop: 24 }}>Published with {face.displayName}’s permission. If this is your profile and you want it changed or removed, <Link to="/faces-of-the-movement#withdraw">tell us here</Link>.</p>
          <div className="actions"><Link to="/faces-of-the-movement#join" className="btn btn--primary">Become a Face of the Movement</Link></div>
        </div>
      </article>
    </>
  );
}

// ---------------------------------------------------------------- adult form

type FV = Omit<FaceInput, 'photo' | 'values'>;
const emptyFace: FV = {
  fullName: '', displayName: '', email: '', country: '', city: '', profession: '', whySupport: '', statement: '', socialHandle: '', websiteUrl: '',
  consentWebsite: false, consentSocial: false, consentPrint: false, consentVideo: false, privacyAck: false, ageConfirmed: false,
};

function FaceForm() {
  const [v, setV] = useState<FV>(emptyFace);
  const [values, setValues] = useState<string[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();
  const countries = useMemo(countryNames, []);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const set = <K extends keyof FV>(k: K, val: FV[K]) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n; }); };

  function pickPhoto(f: File | null) {
    setErrors((e) => { const n = { ...e }; delete n.photo; return n; });
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null); setPhoto(null);
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setErrors((e) => ({ ...e, photo: 'Choose a JPG, PNG or WebP image.' })); return; }
    if (f.size > PHOTO_MAX) { setErrors((e) => ({ ...e, photo: `That photo is ${(f.size / 1048576).toFixed(1)} MB. The limit is 5 MB.` })); return; }
    setPhoto(f); setPreview(URL.createObjectURL(f));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!v.fullName.trim()) e.fullName = 'Enter your full name.';
    if (!v.displayName.trim()) e.displayName = 'Enter the name to show on the website.';
    if (!isEmail(v.email)) e.email = 'Enter an email address in the format name@example.com.';
    if (!v.country) e.country = 'Choose your country.';
    if (!v.profession.trim()) e.profession = 'Enter your profession.';
    if (!photo) e.photo = errors.photo ?? 'Add a photograph of yourself.';
    if (v.whySupport.trim().length < 20) e.whySupport = 'Tell us why you support NWIU (at least 20 characters).';
    if (v.statement.trim().length < 10) e.statement = 'Write a short personal statement (at least 10 characters).';
    if (!values.length) e.values = 'Choose at least one value you stand for.';
    if (v.websiteUrl && !/^https:\/\/\S+$/.test(v.websiteUrl.trim())) e.websiteUrl = 'Use a full link starting with https://';
    if (!v.ageConfirmed) e.ageConfirmed = 'Faces of the Movement is for adults aged 18 and over.';
    if (!v.consentWebsite) e.consentWebsite = 'Your profile can only appear in the gallery with permission for the website.';
    if (!v.privacyAck) e.privacyAck = 'Please confirm you have read the privacy notice.';
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setServerError(null);
    const e = validate();
    setErrors(e); setAttempt((a) => a + 1);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await data.faces.submit({ ...v, values, photo }, { website: hp, startedAt, turnstileToken });
    setBusy(false);
    if (res.ok) setDone(true);
    else { setServerError(res.error); if (res.fieldErrors) setErrors(res.fieldErrors); }
  }

  if (done) return (
    <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
      <h3 className="secondary">Thank you for lending your face to the movement.</h3>
      <p>Your application has reached our team and is not public. We review every profile by hand and will email you once it has been approved.</p>
      <p>If you change your mind, use the removal form below or write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      <InviteFriend />
    </div>
  );

  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-label="Become a Face of the Movement">
      <ErrorSummary errors={errors} attempt={attempt} />
      {serverError && <div className="notice notice--error" role="alert"><strong>Your application was not sent</strong>{serverError} Your answers are still here.</div>}
      <div className="form__grid">
        <div className="form__half"><TextField name="fullName" label="Full name" hint="Private. Only our team sees it." autoComplete="name" value={v.fullName} error={errors.fullName} onChange={(e) => set('fullName', e.target.value)} /></div>
        <div className="form__half"><TextField name="displayName" label="Preferred public display name" hint="The name shown on your profile." value={v.displayName} maxLength={80} error={errors.displayName} onChange={(e) => set('displayName', e.target.value)} /></div>
        <div className="form__half"><TextField name="email" label="Email address" type="email" inputMode="email" autoComplete="email" hint="Private. Never published." value={v.email} error={errors.email} onChange={(e) => set('email', e.target.value)} /></div>
        <div className="form__half"><TextField name="profession" label="Profession" hint="For example: Teacher, Nurse, Student, Entrepreneur." value={v.profession} maxLength={100} error={errors.profession} onChange={(e) => set('profession', e.target.value)} /></div>
        <div className="form__half">
          <SelectField name="country" label="Country" value={v.country} error={errors.country} onChange={(e) => set('country', e.target.value)}>
            <option value="">Choose your country</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </SelectField>
        </div>
        <div className="form__half"><TextField name="city" label="City" optional autoComplete="address-level2" value={v.city ?? ''} maxLength={80} onChange={(e) => set('city', e.target.value)} /></div>

        <div className="form__full">
          <div className={`field${errors.photo ? ' has-error' : ''}`}>
            <label className="field__label" htmlFor="face-photo">Photograph</label>
            <p className="field__hint" id="face-photo-hint">A clear, recent photo of you alone, facing the camera. JPG, PNG or WebP, up to 5 MB. Kept private until approved.</p>
            {errors.photo && <p className="field__error" id="face-photo-error"><span>{errors.photo}</span></p>}
            <div className="file-drop face-photo-pick">
              {preview && <img src={preview} alt="Your chosen photograph" className="face-photo-pick__preview" />}
              <div>
                <input id="face-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby={`face-photo-hint${errors.photo ? ' face-photo-error' : ''}`} onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)} />
                {photo && <p className="small">Selected: {photo.name}</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="form__full"><TextArea name="whySupport" label="Why do you support NWIU?" rows={5} maxLength={2000} hint="For our team. Not shown on your profile." value={v.whySupport} error={errors.whySupport} onChange={(e) => set('whySupport', e.target.value)} /></div>
        <div className="form__full"><TextArea name="statement" label="Personal statement or quote" rows={3} maxLength={300} hint="Shown with your photograph. One or two sentences in your own words." value={v.statement} error={errors.statement} onChange={(e) => set('statement', e.target.value)} /></div>

        <fieldset className={`form__full${errors.values ? ' has-error' : ''}`}>
          <legend>Values you represent</legend>
          <p className="field__hint" style={{ marginBottom: 8 }}>Choose up to five.</p>
          {errors.values && <p className="field__error"><span>{errors.values}</span></p>}
          <div className="themes-pick">
            {FACE_VALUES.map((t) => (
              <label key={t}><input type="checkbox" checked={values.includes(t)} disabled={!values.includes(t) && values.length >= 5}
                onChange={(e) => { setValues((x) => e.target.checked ? [...x, t] : x.filter((y) => y !== t)); setErrors((er) => { const n = { ...er }; delete n.values; return n; }); }} />{t}</label>
            ))}
          </div>
        </fieldset>

        <div className="form__half"><TextField name="socialHandle" label="Social media handle" optional hint="For example @yourname. Private unless you ask us to tag you." value={v.socialHandle ?? ''} maxLength={100} onChange={(e) => set('socialHandle', e.target.value)} /></div>
        <div className="form__half"><TextField name="websiteUrl" label="Website or LinkedIn link" optional type="url" inputMode="url" placeholder="https://" value={v.websiteUrl ?? ''} error={errors.websiteUrl} onChange={(e) => set('websiteUrl', e.target.value)} /></div>

        <fieldset className="form__full faces-consents">
          <legend>Your permissions</legend>
          <p className="field__hint">Each permission is separate. Tick only the ones you are happy with. You can withdraw any of them later.</p>
          <Checkbox name="ageConfirmed" label="I am 18 or over." checked={v.ageConfirmed} error={errors.ageConfirmed} onChange={(e) => set('ageConfirmed', e.target.checked)} />
          <Checkbox name="consentWebsite" label="Website profile: you may publish my photograph, display name, profession, country and statement in the Faces of the Movement gallery on nowomanisugly.org." checked={v.consentWebsite} error={errors.consentWebsite} onChange={(e) => set('consentWebsite', e.target.checked)} />
          <Checkbox name="consentSocial" label="Social media: you may also share my profile on the movement’s social media channels." checked={v.consentSocial} onChange={(e) => set('consentSocial', e.target.checked)} />
          <Checkbox name="consentPrint" label="Print: you may use my profile in printed publicity, such as posters, flyers and banners." checked={v.consentPrint} onChange={(e) => set('consentPrint', e.target.checked)} />
          <Checkbox name="consentVideo" label="Video: you may contact me about taking part in video or publicity content." checked={v.consentVideo} onChange={(e) => set('consentVideo', e.target.checked)} />
          <Checkbox name="privacyAck" label={<>I have read the <Link to="/privacy">privacy notice</Link> and understand how my information is used and kept.</>} checked={v.privacyAck} error={errors.privacyAck} onChange={(e) => set('privacyAck', e.target.checked)} />
        </fieldset>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {captcha}
      <SubmitButton busy={busy} busyLabel="Sending your application…">Send my application</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------- withdrawal

function WithdrawForm({ defaultKind = 'adult' }: { defaultKind?: 'adult' | 'youth' }) {
  const [kind, setKind] = useState<'adult' | 'youth'>(defaultKind);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = kind === 'youth' ? 'Enter the chosen name used on the contribution.' : 'Enter the name on the profile.';
    if (!isEmail(email)) e.email = kind === 'youth' ? 'Enter the parent or guardian email address that was used.' : 'Enter the email address you applied with.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setServerError(null);
    const res = await data.faces.withdraw({ kind, name, email, details }, { website: hp, startedAt });
    setBusy(false);
    if (res.ok) setDone(true); else { setServerError(res.error); if (res.fieldErrors) setErrors(res.fieldErrors); }
  }

  if (done) return <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}><h3 className="secondary">Request received.</h3><p>We will remove it as soon as possible and confirm by email.</p></div>;
  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-label="Removal request">
      {serverError && <div className="notice notice--error" role="alert">{serverError}</div>}
      <div className="form__grid">
        <div className="form__full">
          <SelectField name="kind" label="What should we remove?" value={kind} onChange={(e) => setKind(e.target.value as 'adult' | 'youth')}>
            <option value="adult">My Face of the Movement profile</option>
            <option value="youth">A Young Voices contribution (parent or guardian)</option>
          </SelectField>
        </div>
        <div className="form__half"><TextField name="name" label={kind === 'youth' ? 'Chosen name on the contribution' : 'Name on the profile'} value={name} error={errors.name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="form__half"><TextField name="email" type="email" inputMode="email" label={kind === 'youth' ? 'Parent or guardian email' : 'Email address you applied with'} value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="form__full"><TextArea name="details" label="Anything else we should know" optional rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      <SubmitButton busy={busy} className="btn btn--ghost">Send removal request</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------- Young Voices

export function YoungVoices() {
  useHashScroll();
  const voices = useAsync(() => data.faces.youthVoices());
  const settings = useAsync(() => data.settings());
  const open = !!settings.data?.youthOpen;
  return (
    <>
      <Seo title="Young Voices of the Movement" description="Young people. Powerful voices. A better society. Young people aged 13 to 17 share their views on confidence, self-esteem, body image, respect and inclusion." />
      <PageHeader title="Young Voices of the Movement" standfirst={<span className="italic-serif faces-hero__line">Young people. Powerful voices. A better society.</span>}>
        <div className="faces-hero__text prose">
          <p>We welcome young people to express their views on confidence, self-esteem, body image, respect and inclusion.</p>
          <p className="small">For ages 13 to 17, with a parent or guardian’s permission. We publish words, not photographs, and never contact details.</p>
        </div>
        {open && <div className="actions"><a href="#share" className="btn btn--primary">Share your voice</a></div>}
      </PageHeader>

      <section className="section--tight" aria-labelledby="voices-title">
        <div className="wrap">
          <h2 className="major" id="voices-title">What young people are saying</h2>
          {voices.loading ? <Loading label="Loading" /> : voices.error ? <LoadError onRetry={voices.reload} /> : !voices.data?.length ? (
            <div className="empty"><p>The first contributions will appear here once our safeguarding lead has reviewed them.</p></div>
          ) : (
            <ul className="voices-grid">
              {voices.data.map((y) => (
                <li key={y.id} className="voice-card">
                  <blockquote className="voice-card__text">{y.contribution.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</blockquote>
                  <p className="voice-card__who">{y.chosenName}, aged {y.ageBand.replace('-', '–')}{y.country ? `, ${y.country}` : ''}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="section band-surface" id="share" aria-labelledby="share-title">
        <div className="wrap split">
          <aside className="prose small" aria-label="How we keep you safe">
            <h2 className="major" id="share-title" style={{ marginTop: 0 }}>Share your voice</h2>
            <h3 className="secondary">How we keep you safe</h3>
            <ul>
              <li>Use your first name or a made-up name. Do not include your surname, school, address or photos.</li>
              <li>Your parent or guardian must give permission, and you must agree too.</li>
              <li>Our designated safeguarding lead reads every contribution before anything is published.</li>
              <li>We never show your parent or guardian’s details, and nobody can message you through this website.</li>
              <li>You or your parent or guardian can ask us to remove it at any time.</li>
            </ul>
            <p><Link to="/safeguarding">Read our safeguarding approach</Link></p>
          </aside>
          {settings.loading ? <Loading /> : open ? <YouthForm /> : (
            <div className="notice" role="status">
              <strong>Opening soon</strong>
              <p>Young Voices will open for contributions once our safeguarding checks are complete. A parent, guardian or teacher can write to <a href={`mailto:${site.email}`}>{site.email}</a> to be told when it opens.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section--tight" aria-labelledby="yv-remove">
        <div className="wrap split">
          <div className="prose small"><h2 className="secondary" id="yv-remove" style={{ marginTop: 0 }}>Remove a contribution</h2><p>Parents and guardians can ask us to take a contribution down at any time.</p></div>
          <WithdrawForm defaultKind="youth" />
        </div>
      </section>
    </>
  );
}

type YV = YouthInput;
const emptyYouth: YV = { chosenName: '', ageBand: '', country: '', contribution: '', guardianName: '', guardianEmail: '', guardianRelationship: '', guardianPermission: false, youngAgreement: false };

function YouthForm() {
  const [v, setV] = useState<YV>(emptyYouth);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hp, setHp] = useState('');
  const startedAt = useStartedAt();
  const [captcha, turnstileToken] = useTurnstile();
  const countries = useMemo(countryNames, []);
  const set = <K extends keyof YV>(k: K, val: YV[K]) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n; }); };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!v.chosenName.trim()) e.chosenName = 'Enter a first name or a made-up name.';
    if (!v.ageBand) e.ageBand = 'Choose your age group.';
    if (v.contribution.trim().length < 20) e.contribution = 'Share a little more (at least 20 characters).';
    if (!v.guardianName.trim()) e.guardianName = 'Enter your parent or guardian’s name.';
    if (!isEmail(v.guardianEmail)) e.guardianEmail = 'Enter your parent or guardian’s email address.';
    if (!v.guardianRelationship.trim()) e.guardianRelationship = 'Say how they are related to you.';
    if (!v.guardianPermission) e.guardianPermission = 'Your parent or guardian must give permission.';
    if (!v.youngAgreement) e.youngAgreement = 'Please confirm that you agree too.';
    setErrors(e); setAttempt((a) => a + 1); setServerError(null);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await data.faces.submitYouth(v, { website: hp, startedAt, turnstileToken });
    setBusy(false);
    if (res.ok) setDone(true); else { setServerError(res.error); if (res.fieldErrors) setErrors(res.fieldErrors); }
  }

  if (done) return (
    <div className="form-success" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
      <h3 className="secondary">Thank you for sharing your voice.</h3>
      <p>Our safeguarding lead will read it before anything is published. We have emailed your parent or guardian to let them know.</p>
    </div>
  );

  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-label="Young Voices contribution">
      <ErrorSummary errors={errors} attempt={attempt} />
      {serverError && <div className="notice notice--error" role="alert"><strong>This was not sent</strong>{serverError}</div>}
      <fieldset className="form__grid">
        <legend className="form__full">About you</legend>
        <div className="form__half"><TextField name="chosenName" label="Chosen name or pseudonym" hint="A first name or a made-up name. No surnames." value={v.chosenName} maxLength={60} error={errors.chosenName} onChange={(e) => set('chosenName', e.target.value)} /></div>
        <div className="form__half">
          <SelectField name="ageBand" label="Age group" value={v.ageBand} error={errors.ageBand} onChange={(e) => set('ageBand', e.target.value as YV['ageBand'])}>
            <option value="">Choose</option><option value="13-15">13 to 15</option><option value="16-17">16 to 17</option>
          </SelectField>
        </div>
        <div className="form__half">
          <SelectField name="country" label="Country" optional value={v.country ?? ''} onChange={(e) => set('country', e.target.value)}>
            <option value="">Prefer not to say</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </SelectField>
        </div>
        <div className="form__full"><TextArea name="contribution" label="Your contribution" rows={7} maxLength={1500} hint="What do confidence, self-esteem, body image, respect or inclusion mean to you? Please do not name other people or your school." value={v.contribution} error={errors.contribution} onChange={(e) => set('contribution', e.target.value)} /></div>
      </fieldset>
      <fieldset className="form__grid" style={{ marginTop: 24 }}>
        <legend className="form__full">Your parent or guardian</legend>
        <p className="field__hint form__full">Never shown publicly. We use these details only to confirm permission and to contact them if needed.</p>
        <div className="form__half"><TextField name="guardianName" label="Parent or guardian’s name" value={v.guardianName} error={errors.guardianName} onChange={(e) => set('guardianName', e.target.value)} /></div>
        <div className="form__half"><TextField name="guardianEmail" type="email" inputMode="email" label="Parent or guardian’s email" value={v.guardianEmail} error={errors.guardianEmail} onChange={(e) => set('guardianEmail', e.target.value)} /></div>
        <div className="form__half"><TextField name="guardianRelationship" label="Relationship to you" hint="For example: Mother, Father, Guardian." value={v.guardianRelationship} error={errors.guardianRelationship} onChange={(e) => set('guardianRelationship', e.target.value)} /></div>
        <div className="form__full">
          <Checkbox name="guardianPermission" label="Parent or guardian: I give permission for this young person’s written contribution and chosen name to be published by the No Woman Is Ugly Movement after safeguarding review." checked={v.guardianPermission} error={errors.guardianPermission} onChange={(e) => set('guardianPermission', e.target.checked)} />
          <Checkbox name="youngAgreement" label="Young person: I agree to share my contribution, and I understand it may be published with my chosen name." checked={v.youngAgreement} error={errors.youngAgreement} onChange={(e) => set('youngAgreement', e.target.checked)} />
        </div>
      </fieldset>
      <Honeypot value={hp} onChange={setHp} />
      {captcha}
      <SubmitButton busy={busy}>Send my contribution</SubmitButton>
    </form>
  );
}

// ================================================================ Phase 3

const SITE = 'https://www.nowomanisugly.org';

/** YouTube link → privacy-enhanced embed address, or null. */
export function youtubeEmbed(url?: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

// ---------------------------------------------------------------- Supporter of the Week

export function SpotlightCard({ face, compact }: { face: PublicFace; compact?: boolean }) {
  return (
    <article className={`spotlight${compact ? ' spotlight--compact' : ''}`} aria-labelledby={`spot-${face.id}`}>
      <img src={face.photoUrl} alt={`${face.displayName}, ${face.profession}`} className="spotlight__photo" width={600} height={750} />
      <div className="spotlight__body">
        <p className="spotlight__label">Supporter of the Week</p>
        <h3 id={`spot-${face.id}`} className="spotlight__name">{face.displayName}</h3>
        <p className="spotlight__who">{face.profession} · {face.city ? `${face.city}, ` : ''}{face.country}</p>
        <blockquote className="spotlight__quote">“{face.statement}”</blockquote>
        <Link to={`/faces-of-the-movement/${face.id}`} className="btn btn--primary">Meet {face.displayName}</Link>
      </div>
    </article>
  );
}

/** Homepage band: Supporter of the Week, else the newest faces, else an invitation. */
export function FacesHomeBand() {
  const { data: faces } = useAsync(() => data.faces.gallery());
  const spot = faces?.find((f) => f.spotlight);
  const recent = (faces ?? []).filter((f) => f.id !== spot?.id).slice(0, 4);
  return (
    <section className="faces-home section" aria-labelledby="fh-title">
      <div className="wrap">
        <div className="faces-home__head">
          <h2 id="fh-title" className="major">Faces of the Movement</h2>
          <p className="italic-serif faces-home__line">Every face represents a voice. Every voice represents a value.</p>
        </div>
        {spot && <SpotlightCard face={spot} />}
        {recent.length > 0 && (
          <ul className="faces-grid faces-grid--home">
            {recent.map((f) => <li key={f.id}><FaceCard face={f} /></li>)}
          </ul>
        )}
        <div className="actions">
          <Link to="/faces-of-the-movement#join" className="btn btn--primary">Become a Face of the Movement</Link>
          {(faces?.length ?? 0) > 0 && <Link to="/faces-of-the-movement/wall" className="text-link">See the Global Wall <span className="arrow" aria-hidden="true">→</span></Link>}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Global Wall

export function GlobalWall() {
  const { data: faces, loading, error, reload } = useAsync(() => data.faces.gallery());
  const byCountry = useMemo(() => {
    const m = new Map<string, number>();
    (faces ?? []).forEach((f) => m.set(f.country, (m.get(f.country) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [faces]);
  const [country, setCountry] = useState('');
  const shown = (faces ?? []).filter((f) => !country || f.country === country);
  return (
    <>
      <Seo title="The Global Wall, Faces of the Movement" description="People from around the world standing together for a world where no woman is judged by how she looks." />
      <PageHeader back={{ to: '/faces-of-the-movement', label: 'Faces of the Movement' }} title="The Global Wall" standfirst="One wall, many countries, one message: no woman is ugly.">
        {faces && faces.length > 0 && (
          <p className="wall-count"><strong className="tnum">{faces.length}</strong> {faces.length === 1 ? 'face' : 'faces'} from <strong className="tnum">{byCountry.length}</strong> {byCountry.length === 1 ? 'country' : 'countries'}</p>
        )}
      </PageHeader>
      <section className="section--tight" aria-label="The wall">
        <div className="wrap">
          {loading ? <Loading label="Building the wall" /> : error ? <LoadError onRetry={reload} /> : !faces?.length ? (
            <div className="empty"><h2 className="secondary">The wall is waiting for its first faces.</h2><div className="actions"><Link to="/faces-of-the-movement#join" className="btn btn--primary">Become a Face of the Movement</Link></div></div>
          ) : (
            <>
              <div className="filter" role="group" aria-label="Show faces from one country">
                <button type="button" className="filter__btn" aria-pressed={!country} onClick={() => setCountry('')}>Everywhere</button>
                {byCountry.map(([c, n]) => <button key={c} type="button" className="filter__btn" aria-pressed={country === c} onClick={() => setCountry(c)}>{c} <span className="tnum">({n})</span></button>)}
              </div>
              <ul className="wall">
                {shown.map((f) => (
                  <li key={f.id} className="wall__tile">
                    <Link to={`/faces-of-the-movement/${f.id}`} className="wall__link">
                      <img src={f.photoUrl} alt="" loading="lazy" width={300} height={300} />
                      <span className="wall__cap"><strong>{f.displayName}</strong><span>{f.country}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="actions" style={{ marginTop: 32 }}>
                <Link to="/faces-of-the-movement#join" className="btn btn--primary">Add your face to the wall</Link>
                <InviteFriend compact />
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------- Invite a Friend

export function InviteFriend({ compact, name }: { compact?: boolean; name?: string }) {
  const [msg, setMsg] = useState('');
  const link = `${SITE}/faces-of-the-movement#join`;
  const text = name
    ? `I’m now a Face of the No Woman Is Ugly Movement. Join me and lend your face to a world where no woman is judged by how she looks:`
    : `I thought of you. The No Woman Is Ugly Movement is inviting people to become Faces of the Movement, standing for a world where no woman is judged by how she looks. Join here:`;
  async function share() {
    if (navigator.share) { try { await navigator.share({ title: 'Become a Face of the Movement', text, url: link }); return; } catch { /* cancelled */ } }
    try { await navigator.clipboard.writeText(`${text} ${link}`); setMsg('Invitation copied. Paste it into a message.'); } catch { setMsg(link); }
  }
  return (
    <div className={`invite${compact ? ' invite--compact' : ''}`}>
      {!compact && <h3 className="secondary invite__title">Invite a friend</h3>}
      {!compact && <p className="small">Know someone who stands for respect and dignity? Send them an invitation. We do not store their details.</p>}
      <div className="invite__btns">
        <a className="btn btn--quiet btn--small" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`} target="_blank" rel="noreferrer noopener">WhatsApp<span className="visually-hidden"> (opens in a new tab)</span></a>
        <a className="btn btn--quiet btn--small" href={`mailto:?subject=${encodeURIComponent('Become a Face of the Movement')}&body=${encodeURIComponent(`${text}\n\n${link}`)}`}>Email</a>
        <button type="button" className="btn btn--quiet btn--small" onClick={share}>{compact ? 'Invite a friend' : 'Share or copy'}</button>
      </div>
      <p className="small" role="status">{msg}</p>
    </div>
  );
}

// ---------------------------------------------------------------- personalised graphic

type Shape = 'square' | 'story';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/); const lines: string[] = []; let line = '';
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}
function cssFont(v: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fallback;
}

async function drawGraphic(face: PublicFace, shape: Shape) {
  const W = 1080, H = shape === 'square' ? 1080 : 1920;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const display0 = cssFont('--font-display', 'Arial Black, sans-serif');
  try { await Promise.all([document.fonts.load(`400 64px ${display0}`), document.fonts.load(`600 40px ${cssFont('--font-script', 'serif')}`), document.fonts.load(`700 30px ${cssFont('--font-body', 'sans-serif')}`)]); } catch { /* fall back to system fonts */ }
  const display = cssFont('--font-display', 'Arial Black, sans-serif');
  const body = cssFont('--font-body', 'Arial, sans-serif');
  const script = cssFont('--font-script', 'Georgia, serif');
  // ground
  g.fillStyle = '#0b2a6b'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffc72c'; g.beginPath(); g.arc(W - 60, 80, 220, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c8102e'; g.beginPath(); g.arc(40, H - 40, 160, 0, Math.PI * 2); g.fill();
  // photo
  const img = await loadImage(face.photoUrl);
  const pw = shape === 'square' ? 440 : 620, ph = Math.round(pw * 1.25);
  const px = shape === 'square' ? 70 : (W - pw) / 2, py = shape === 'square' ? (H - ph) / 2 : 170;
  const r = Math.min(img.width / pw, img.height / ph);
  const sw = pw * r, sh = ph * r;
  g.save(); g.beginPath();
  const rr = (g as CanvasRenderingContext2D & { roundRect?: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect;
  if (rr) rr.call(g, px, py, pw, ph, 40); else g.rect(px, py, pw, ph);
  g.clip();
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, px, py, pw, ph); g.restore();
  // text
  const tx = shape === 'square' ? px + pw + 60 : 90, tw = shape === 'square' ? W - tx - 60 : W - 180;
  let y = shape === 'square' ? 210 : py + ph + 110;
  g.fillStyle = '#ffc72c'; g.font = `700 ${shape === 'square' ? 30 : 40}px ${body}`; g.textBaseline = 'alphabetic';
  g.fillText('I AM A FACE OF', tx, y); y += shape === 'square' ? 40 : 54; g.fillText('THE MOVEMENT', tx, y);
  y += shape === 'square' ? 90 : 120;
  g.fillStyle = '#ffffff'; g.font = `400 ${shape === 'square' ? 64 : 92}px ${display}`;
  for (const l of wrap(g, face.displayName.toUpperCase(), tw).slice(0, 2)) { g.fillText(l, tx, y); y += shape === 'square' ? 68 : 96; }
  g.fillStyle = '#dce6f7'; g.font = `600 ${shape === 'square' ? 28 : 38}px ${body}`;
  g.fillText(`${face.profession} · ${face.country}`.slice(0, 60), tx, y); y += shape === 'square' ? 70 : 100;
  g.fillStyle = '#ffffff'; g.font = `600 ${shape === 'square' ? 36 : 52}px ${script}`;
  for (const l of wrap(g, `“${face.statement}”`, tw).slice(0, shape === 'square' ? 6 : 4)) { g.fillText(l, tx, y); y += shape === 'square' ? 46 : 66; }
  // footer
  g.fillStyle = '#ffc72c'; g.font = `700 ${shape === 'square' ? 28 : 38}px ${body}`;
  const fy = H - (shape === 'square' ? 70 : 140);
  g.fillText('NO WOMAN IS UGLY MOVEMENT', shape === 'square' ? tx : 90, fy);
  g.fillStyle = '#ffffff'; g.font = `500 ${shape === 'square' ? 26 : 34}px ${body}`;
  g.fillText('nowomanisugly.org', shape === 'square' ? tx : 90, fy + (shape === 'square' ? 38 : 50));
  return c;
}

export function GraphicMaker({ face }: { face: PublicFace }) {
  const [shape, setShape] = useState<Shape>('square');
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true; let made: string | null = null;
    setUrl(null); setErr('');
    drawGraphic(face, shape).then((c) => new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))).then((b) => {
      if (!live || !b) return; made = URL.createObjectURL(b); setUrl(made);
    }).catch(() => live && setErr('The graphic could not be made in this browser. Please try another browser.'));
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [face, shape]);
  const file = `${face.displayName.replace(/[^A-Za-z0-9]+/g, '-')}-face-of-the-movement-${shape}.png`;
  return (
    <section className="graphic" aria-labelledby="gr-title">
      <h2 id="gr-title" className="secondary">Your shareable graphic</h2>
      <p className="small muted">For {face.displayName} to share. Choose a shape, download it and post it on your own channels.</p>
      <div className="filter" role="group" aria-label="Graphic shape">
        <button type="button" className="filter__btn" aria-pressed={shape === 'square'} onClick={() => setShape('square')}>Square post</button>
        <button type="button" className="filter__btn" aria-pressed={shape === 'story'} onClick={() => setShape('story')}>Story (tall)</button>
      </div>
      {err ? <p className="field__error"><span>{err}</span></p> : url ? (
        <>
          <img src={url} alt={`Graphic: ${face.displayName} is a Face of the No Woman Is Ugly Movement`} className={`graphic__preview graphic__preview--${shape}`} />
          <div className="actions"><a href={url} download={file} className="btn btn--primary">Download graphic</a></div>
        </>
      ) : <Loading label="Making your graphic" />}
    </section>
  );
}
