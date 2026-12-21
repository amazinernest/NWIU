import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { site } from '../content/site';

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

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="16 December 2026" description="How the No Woman Is Ugly Movement collects, uses and protects personal information."
      standfirst="What we collect, why, who can see it, how long we keep it, and how to ask us to change or delete it.">
      <h2>Who we are</h2>
      <p>The No Woman Is Ugly Movement (“the movement”), convened by {site.convener.name}, is responsible for personal information collected through this website. Contact: {email}.</p>
      <h2>What we collect and why</h2>
      <ul>
        <li><strong>Stories:</strong> display name, email address, optional country, your story, optional photograph and your permissions. Used to review and, with your permission, publish your story. Your email is used only to contact you about it.</li>
        <li><strong>Pledges (the Global Declaration of Support):</strong> the date, how you are taking part, and your name, country, organisation and email if you give them. Used to count genuine declarations and show the public totals (total declarations, countries and organisations). Your name, country and organisation are shown publicly only if you tick the box giving permission, and only if you are 18 or over. Your email is never shown. It is used for a confirmation and to stop the same email being counted twice, and you are added to our mailing list only if you ask for news. You can ask us to remove your declaration or your name at any time.</li>
        <li><strong>Newsletter:</strong> your email address and the wording you agreed to. Used to send the newsletter after you confirm.</li>
        <li><strong>Registrations and enquiries</strong> (volunteers, ambassadors, partners, schools, contact): the details you enter. Used to reply and to organise the activity you asked about.</li>
        <li><strong>Donations</strong> (when open): amount, frequency and a payment reference from our payment provider. We never receive or store card details.</li>
      </ul>
      <h2>Our lawful bases</h2>
      <p>Consent for the newsletter and for publishing stories and photographs; legitimate interests for replying to enquiries and keeping the site secure; legal obligation for donation records.</p>
      <h2>Who can see your information</h2>
      <p>Only authorised members of the team, each limited to what their role needs. Stories and their email addresses are visible only to moderators. We use service providers to host the site and database, send email and process payments; they act on our instructions. We do not sell or share your information for marketing.</p>
      <h2>How long we keep it</h2>
      <ul>
        <li>Stories not published: deleted 12 months after review.</li>
        <li>Enquiries and registrations: two years after our last contact, unless you become an active volunteer or partner.</li>
        <li>Newsletter: until you unsubscribe.</li>
        <li>Donation records: as long as the law requires.</li>
      </ul>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your information, withdraw consent, or object to how we use it. Write to {email} or use the <Link to="/contact?topic=removal">removal request form</Link>. You can also complain to the data-protection regulator where you live.</p>
      <h2>Cookies</h2>
      <p>The site uses only what it needs to work, such as remembering your cookie choice. Change your choice at any time from Cookie Preferences in the footer.</p>
      <h2>Counting visits</h2>
      <p>We count page views, music plays and downloads so we know what people find useful. This uses no cookies and stores nothing on your device. Each visit is recorded with the page, the approximate country and a scrambled code made from your connection and browser that changes every day, so it cannot identify you or follow you between days or sites.</p>
      <h2>Children</h2>
      <p>Story submission is open to adults only. See our <Link to="/safeguarding">safeguarding approach</Link>.</p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms of Use" updated="16 December 2026" description="The terms that apply when you use the No Woman Is Ugly Movement website."
      standfirst="The rules for using this website and for content you share with us.">
      <h2>Using the site</h2>
      <p>You may use this website to learn about the movement, take part in its activities and share its content for non-commercial purposes, with credit.</p>
      <h2>Content you share</h2>
      <p>You keep ownership of stories and photographs you send. By giving permission to publish, you allow the movement to publish them on its website and channels, and to make small edits that you have approved. You can withdraw permission at any time; we will remove the content from the website and stop new use.</p>
      <p>Please do not send content that is unlawful, identifies others without their agreement, or ranks or attacks other people. We may decline or remove anything that does not meet our <Link to="/share-your-story/guidelines">story guidelines</Link>.</p>
      <h2>Our content</h2>
      <p>The name, campaign lines, design and text of this site belong to the movement. Ask us before using them commercially or on merchandise.</p>
      <h2>Links to other sites</h2>
      <p>We are not responsible for the content of other websites we link to.</p>
      <h2>Changes</h2>
      <p>We may update these terms. The date at the top shows the latest version.</p>
      <h2>Contact</h2>
      <p>{email}</p>
    </LegalPage>
  );
}

export function Safeguarding() {
  return (
    <LegalPage title="Safeguarding" updated="16 December 2026" description="How the No Woman Is Ugly Movement protects children, young people and adults at risk."
      standfirst="How we protect children, young people and adults at risk in everything we do online and in person.">
      <h2>Our commitment</h2>
      <p>The wellbeing of the people we work with comes before any campaign, story or event. Everyone who works or volunteers with us is expected to follow this approach.</p>
      <h2>Online</h2>
      <ul>
        <li>Story submission is open only to adults aged 18 and over.</li>
        <li>A separate process for younger contributors will require a parent or guardian’s consent and review by a trained safeguarding lead before anything is published.</li>
        <li>We never publish identifying school details, addresses or unnecessary personal information.</li>
        <li>Every submission is read by a person before it can become public.</li>
      </ul>
      <h2>In schools and youth settings</h2>
      <ul>
        <li>Sessions are delivered with a member of the host organisation’s staff present.</li>
        <li>Facilitators and volunteers working with young people provide references and the background checks required where they work.</li>
        <li>We do not photograph or film young people without written consent from a parent or guardian and the setting.</li>
      </ul>
      <h2>If you are worried</h2>
      <p>If a child or adult is in immediate danger, contact local emergency services first. To raise a concern about anyone connected with the movement, write to {email} with “Safeguarding” in the subject. Concerns are handled confidentially by the designated safeguarding lead.</p>
      <p className="small muted">A designated safeguarding lead must be named here before launch.</p>
    </LegalPage>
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
