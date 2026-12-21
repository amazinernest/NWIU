import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { Photo } from '../components/Photo';
import { SmartForm } from '../components/SmartForm';
import { InvolvedList } from './Home';
import { site } from '../content/site';

export function GetInvolved() {
  return (
    <>
      <Seo title="Get Involved" description="Volunteer, become an ambassador or partner, bring the programme to your school, share your story or support the No Woman Is Ugly Movement." />
      <PageHeader title="There is a place for you in this movement." standfirst="Choose the way that fits the time and skills you have. Every route leads to a short form; a person reads every one." />
      <section className="section--tight" aria-labelledby="rrt-feature">
        <div className="wrap">
          <Link to="/get-involved/rise-recover-thrive" className="hi-feature">
            <span className="hi-feature__tag">Flagship programme</span>
            <span id="rrt-feature" className="hi-feature__title">Rise, Recover &amp; Thrive</span>
            <span className="hi-feature__text">Helping women and girls recover from appearance-based bullying, rebuild their confidence and pursue the future they deserve. Donate, apply for support, partner with us or volunteer as a mentor.</span>
            <span className="hi-feature__go">See the programme <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>
      <section className="section--tight">
        <div className="wrap involved__grid">
          <Photo slot="involved" sizes="(min-width: 1024px) 34vw, 100vw" />
          <InvolvedList />
        </div>
      </section>
    </>
  );
}

const availability = ['A few hours a month', 'A few hours a week', 'For specific events', 'Not sure yet'];

export function Volunteer() {
  return (
    <>
      <Seo title="Become a Volunteer" description="Register as a volunteer with the No Woman Is Ugly Movement." />
      <PageHeader back={{ to: '/get-involved', label: 'Get Involved' }} title="Become a Volunteer" standfirst="Help at events, in schools, online or behind the scenes. Tell us what you can offer and we will match you to work as it starts." />
      <section className="section--tight">
        <div className="wrap split">
          <div className="prose small">
            <h2 className="secondary" style={{ marginTop: 0 }}>What volunteers do</h2>
            <ul>
              <li>Run stalls and welcome people at events</li>
              <li>Help with social media, writing, design, photography or video</li>
              <li>Support school sessions alongside trained facilitators</li>
              <li>Translate materials into other languages</li>
            </ul>
            <p>Volunteers working with young people will be asked for references and any background checks required where they live, as set out in our <Link to="/safeguarding">safeguarding approach</Link>.</p>
          </div>
          <SmartForm
            kind="volunteer"
            submitLabel="Register as a volunteer"
            fields={[
              { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', inputMode: 'tel', optional: true, half: true },
              { name: 'location', label: 'Town or city, and country', autoComplete: 'address-level2', half: true },
              { name: 'availability', label: 'How much time could you give?', type: 'select', options: availability },
              { name: 'skills', label: 'Skills or experience you would like to use', type: 'textarea', maxLength: 2000, rows: 4 },
              { name: 'why', label: 'Why would you like to volunteer?', type: 'textarea', maxLength: 2000, rows: 4, optional: true },
              { name: 'adult', label: 'I am 18 or over', type: 'checkbox' },
            ]}
            success={{ title: 'Thank you for offering your time.', body: <p>Your registration has reached us. We will be in touch as volunteer roles open in your area.</p> }}
          />
        </div>
      </section>
    </>
  );
}

export function Ambassador() {
  return (
    <>
      <Seo title="Become an Ambassador" description="Apply to represent the No Woman Is Ugly Movement in your school, workplace, community or city." />
      <PageHeader back={{ to: '/get-involved', label: 'Get Involved' }} title="Become an Ambassador" standfirst="Ambassadors carry the message where they live and work: a campus, a congregation, an office, a neighbourhood or an online community." />
      <section className="section--tight">
        <div className="wrap split">
          <div className="prose small">
            <h2 className="secondary" style={{ marginTop: 0 }}>What we ask</h2>
            <ul>
              <li>Share the campaigns in your community and online</li>
              <li>Organise at least one conversation, talk or event a year</li>
              <li>Speak in line with our values: no comparison, no ranking</li>
            </ul>
            <h2 className="secondary">What you receive</h2>
            <ul>
              <li>Campaign materials and briefings</li>
              <li>An introduction to other ambassadors</li>
              <li>Support from the team when you plan something</li>
            </ul>
            <p>The ambassador programme is opening in stages. We will tell you when it starts where you are.</p>
          </div>
          <SmartForm
            kind="ambassador"
            submitLabel="Apply to be an ambassador"
            fields={[
              { name: 'location', label: 'Town or city, and country', half: true },
              { name: 'community', label: 'Community you would represent', hint: 'For example a university, church, mosque, workplace or online group.', half: true },
              { name: 'social', label: 'Social media handle', optional: true, half: true, hint: 'If you would share the campaign there.' },
              { name: 'why', label: 'Why do you want to be an ambassador?', type: 'textarea', maxLength: 2000, rows: 5 },
              { name: 'idea', label: 'One thing you would like to organise', type: 'textarea', maxLength: 1500, rows: 3, optional: true },
              { name: 'adult', label: 'I am 18 or over', type: 'checkbox' },
            ]}
            success={{ title: 'Thank you. Your application has reached us.', body: <p>We read every application and will reply as the programme opens in your area.</p> }}
          />
        </div>
      </section>
    </>
  );
}

export function Partner() {
  return (
    <>
      <Seo title="Become a Partner" description="Partnership enquiries for organisations, schools, brands and media who want to work with the No Woman Is Ugly Movement." />
      <PageHeader back={{ to: '/get-involved', label: 'Get Involved' }} title="Become a Partner" standfirst="We are looking for organisations that share our values to work with us on campaigns, education, events and research." />
      <section className="section--tight">
        <div className="wrap split">
          <div className="prose small">
            <h2 className="secondary" style={{ marginTop: 0 }}>Before you write</h2>
            <p>We will not partner on anything that ranks women by appearance, promotes cosmetic transformation as self-worth, or uses before-and-after imagery.</p>
            <p>Any partner logos on this site will appear only after a partnership is agreed in writing.</p>
            <p>For press and media, write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
          </div>
          <SmartForm
            kind="partner"
            submitLabel="Send partnership enquiry"
            fields={[
              { name: 'organisation', label: 'Organisation', autoComplete: 'organization', half: true },
              { name: 'role', label: 'Your role', autoComplete: 'organization-title', half: true },
              { name: 'orgSite', label: 'Organisation website', type: 'url', inputMode: 'url', optional: true, half: true },
              { name: 'type', label: 'Type of organisation', type: 'select', options: ['Charity or non-profit', 'School or university', 'Business or brand', 'Media', 'Faith organisation', 'Government or public body', 'Other'], half: true },
              { name: 'proposal', label: 'What would you like to do together?', type: 'textarea', maxLength: 3000 },
            ]}
            success={{ title: 'Thank you. Your enquiry has reached us.', body: <p>We aim to reply within ten working days.</p> }}
          />
        </div>
      </section>
    </>
  );
}
