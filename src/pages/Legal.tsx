import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { site } from '../content/site';
import { PolicyText, slug } from '../components/PolicyText';
import privacyText from '../content/policies/privacy.md?raw';
import termsText from '../content/policies/terms.md?raw';
import safeguardingText from '../content/policies/safeguarding.md?raw';

function LegalPage({ title, standfirst, description, updated, children }: { title: string; standfirst: string; description: string; updated: string; children: ReactNode }) {
  return (
    <>
      <Seo title={title} description={description} />
      <PageHeader title={title} standfirst={standfirst} tone="surface" />
      <section className="section--tight">
        <div className="wrap legal prose">
          <div className="notice draft-note"><strong>Draft for review</strong>This text was prepared with the website and must be checked by someone qualified in the law that applies to the movement before launch. Last updated {updated}.</div>
          {children}
        </div>
      </section>
    </>
  );
}

const email = <a href={`mailto:${site.email}`}>{site.email}</a>;

type Meta = { effective: string; reviewed?: string; extra?: [string, string][] };

/** The client's approved policy documents, shown with their dates and a contents list. */
function PolicyPage({ title, description, standfirst, meta, source, children }: { title: string; description: string; standfirst: string; meta: Meta; source: string; children?: ReactNode }) {
  const headings = source.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
  return (
    <>
      <Seo title={title} description={description} />
      <PageHeader title={title} standfirst={standfirst} tone="surface" />
      <section className="section--tight">
        <div className="wrap legal prose">
          <dl className="policy-meta">
            <div><dt>Effective date</dt><dd>{meta.effective}</dd></div>
            {meta.reviewed && <div><dt>Last reviewed</dt><dd>{meta.reviewed}</dd></div>}
            {meta.extra?.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {headings.length > 6 && (
            <nav className="policy-toc" aria-label="Contents">
              <p className="policy-toc__label">Contents</p>
              <ol>{headings.map((h) => <li key={h}><a href={`#${slug(h)}`}>{h.replace(/^[\d.]+\s*/, '')}</a></li>)}</ol>
            </nav>
          )}
          <PolicyText source={source} />
          {children}
        </div>
      </section>
    </>
  );
}

export function Privacy() {
  return (
    <PolicyPage title="Privacy and Data Protection Policy" description="How the No Woman Is Ugly Movement collects, uses and protects personal information."
      standfirst="Your dignity, privacy and personal information deserve protection."
      meta={{ effective: '21 December 2026', reviewed: '21 December 2026', extra: [['Status', 'Independent, unregistered movement operating from the United Kingdom']] }}
      source={privacyText}>
      <h2 id="this-website">How this website handles your information</h2>
      <p>These details explain what each part of this website collects.</p>
      <ul>
        <li><strong>Stories:</strong> display name, email address, optional country, your story, optional photograph and your permissions. Used to review and, with your permission, publish your story. Your email is used only to contact you about it.</li>
        <li><strong>Pledges (the Global Declaration of Support):</strong> the date, your name, email address and country, how you are taking part, and your organisation if you give it. Each email address can be used for one declaration. Your name, country and organisation are shown publicly only if you tick the box giving permission, and only if you are 18 or over. Your email is never shown, and you are added to our mailing list only if you ask for news.</li>
        <li><strong>Faces of the Movement (adults 18+):</strong> your full name, display name, email, country, optional city, profession, photograph, why you support us, your statement, the values you chose, optional social handle and website, and each permission with the date you gave it. Your photograph is stored privately and copied to the public gallery only after a person approves your profile. Only your photograph, display name, profession, country (and city if given), statement and values are shown publicly, and only on the channels you gave permission for. Profiles are reviewed every six months and stay published only with your continued permission. Records of withdrawn or rejected applications are deleted within 12 months unless the law requires longer.</li>
        <li><strong>Young Voices (ages 13 to 17):</strong> a chosen name or pseudonym, age group, optional country and the written contribution, plus a parent or guardian's name, email and relationship and both permissions with the date. Kept separate from adult records and opened only by our designated safeguarding lead and the people they authorise. We publish only the reviewed words, the chosen name, the age group and, if given, the country: never photographs, surnames, schools, contact details or guardian details, and nobody can message a young person through this website. A parent or guardian can ask us to remove a contribution at any time.</li>
        <li><strong>Rise, Recover &amp; Thrive applications:</strong> the details and experiences you choose to share. Read in confidence by a small team and never published or shared without your permission.</li>
        <li><strong>Newsletter:</strong> your email address and the wording you agreed to.</li>
        <li><strong>Other forms</strong> (volunteers, mentors, ambassadors, partners, schools, Fit &amp; Wellness, contact): the details you enter, used to reply and to organise what you asked about.</li>
        <li><strong>Donations</strong> (when open): amount, frequency and a payment reference from our payment provider. We never receive or store card details.</li>
        <li><strong>Counting visits:</strong> we count page views, music plays and downloads without cookies. Each visit is recorded with the page, an approximate area and a scrambled code that changes every day, so it cannot identify you or follow you between days or sites. You can switch this off under Cookie Preferences in the footer.</li>
      </ul>
      <p>To see, correct or delete your information, write to {email} or use the <Link to="/contact?topic=removal">removal request form</Link>.</p>
    </PolicyPage>
  );
}

export function Terms() {
  return (
    <PolicyPage title="Website Terms and Conditions" description="The terms for using the No Woman Is Ugly Movement website."
      standfirst="Everyone deserves dignity. Nobody should be reduced to a judgement about their appearance."
      meta={{ effective: '21 December 2026' }} source={termsText} />
  );
}

export function Safeguarding() {
  return (
    <PolicyPage title="Safeguarding and Child Protection Policy" description="How the No Woman Is Ugly Movement protects children, young people, women and adults in all its activities."
      standfirst="Every woman and girl deserves to feel safe, protected, respected and valued. Safeguarding is everyone’s responsibility."
      meta={{ effective: '21 December 2026', extra: [['Designated Safeguarding Lead', 'Olusola Esan, Founder/Convener'], ['Deputy Safeguarding Lead', 'To be confirmed'], ['Review', 'Annually, or after a significant incident or organisational change']] }}
      source={safeguardingText}>
      <div className="notice policy-urgent"><strong>Worried about someone?</strong>If anyone is in immediate danger, call 999 in the UK or your local emergency number elsewhere. To report a concern, email {email} with “Safeguarding” in the subject. If the concern involves the Founder/Convener, report it directly to an external safeguarding authority.</div>
    </PolicyPage>
  );
}

export function Accessibility() {
  return (
    <LegalPage title="Accessibility Statement" updated="16 December 2026" description="How accessible the No Woman Is Ugly Movement website is, and how to report a problem."
      standfirst="We want every woman to be able to use this site, whatever device, browser or assistive technology she uses.">
      <h2>What we aim for</h2>
      <p>The website is designed to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.</p>
      <h2>What we have done</h2>
      <ul>
        <li>Text and background colours checked by calculation to meet AA contrast.</li>
        <li>Every page works with a keyboard, with a visible focus outline and a skip link.</li>
        <li>Form fields have visible labels, and errors are explained beside the field.</li>
        <li>Pages reflow on small screens and at 200% zoom without sideways scrolling.</li>
        <li>Movement is reduced for anyone who has asked their device to reduce motion.</li>
        <li>Images have text descriptions; decorative marks are hidden from screen readers.</li>
      </ul>
      <h2>Known limitations</h2>
      <p>The site has been checked with automated tools and by hand in a desktop browser. It has not yet been tested with disabled users or with every screen reader. Videos added in future must have captions and transcripts before they are published.</p>
      <h2>Tell us about a problem</h2>
      <p>If something does not work for you, write to {email}. Tell us the page and what happened. We aim to reply within ten working days.</p>
    </LegalPage>
  );
}
