import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Photo } from '../components/Photo';
import { SmartForm } from '../components/SmartForm';

const whatWeDo = [
  { title: 'Fitness Education and Wellness Lectures', text: 'Educational sessions and interactive lectures on physical fitness, healthy lifestyles, exercise, nutrition, self-care and the importance of staying active.' },
  { title: 'Live Group Fitness Sessions', text: 'Women and girls coming together for aerobics, dancing, stretching, walking challenges and other accessible exercise.' },
  { title: 'Online Fitness Community', text: 'Live virtual classes, online demonstrations and wellness discussions, so women and girls can take part from any country.' },
  { title: 'Community Fitness Events', text: 'Wellness days, outdoor activities and community exercise programmes that build friendship, participation and mutual support.' },
  { title: 'Healthy Living and Nutrition Awareness', text: 'Informed choices around balanced nutrition, hydration, rest, healthy habits and general wellbeing.' },
];

const pillars = [
  { title: 'NWIU Wellness Academy', text: 'Educational lectures, expert talks and healthy-living workshops.' },
  { title: 'NWIU Move Together', text: 'Live group aerobics, dancing, stretching and fitness demonstrations.' },
  { title: 'NWIU Fitness in Our Communities', text: 'Fitness outreach in schools, churches, community centres and public spaces.' },
  { title: 'NWIU Global Fitness Connect', text: 'Online fitness sessions connecting women and girls across countries.' },
];

const activities = [
  'Group aerobics and dance fitness',
  'Walking and jogging clubs',
  'Gentle fitness and stretching',
  'Strength and flexibility activities',
  'Intergenerational fitness events',
  'Special fitness days for women and girls',
  'Online international fitness challenges',
];

const lectures = [
  ['Understanding Your Body', 'Appreciating body diversity'],
  ['Fitness for Every Woman', 'Exercise for different ages and abilities'],
  ['Healthy Eating', 'Balanced nutrition and hydration'],
  ['The Importance of Physical Activity', 'Benefits of regular movement'],
  ['Fitness and Self-Esteem', 'Building confidence through wellness'],
  ['Ageing Gracefully', 'Maintaining mobility and strength'],
  ['Healthy Habits for Teenage Girls', 'Developing positive habits early'],
  ['Rest and Recovery', 'Sleep, relaxation and recovery'],
];

const who = [
  'Adolescent girls, through age-appropriate and supervised programmes',
  'Young adult women',
  'Mothers and working women',
  'Older women and senior citizens',
  'Women of all body shapes and sizes',
  'Women with disabilities, with suitable adaptations',
  'Women from all races, cultures and communities',
];

export default function Fitness() {
  return (
    <>
      <Seo
        title="NWIU Fit & Wellness"
        description="An inclusive fitness and healthy-living initiative of the No Woman Is Ugly Movement for women and girls of every age, size, shape and ability."
      />

      <section className="fit-hero" aria-labelledby="page-title">
        <div className="wrap fit-hero__grid">
          <div>
            <p className="opening__eyebrow">NWIU Fit &amp; Wellness</p>
            <h1 id="page-title" tabIndex={-1}>Move your body. Celebrate yourself. Live healthier.</h1>
            <p className="fit-hero__tag">Your body deserves care, not criticism. Your health deserves attention, not comparison.</p>
            <p className="fit-hero__lead">An inclusive fitness and healthy-living initiative of the No Woman Is Ugly Movement, encouraging women and girls to embrace healthier lifestyles, build a positive relationship with their bodies and discover the joy of physical activity.</p>
            <div className="actions">
              <a href="#join" className="btn btn--primary">Join NWIU Fit &amp; Wellness</a>
              <Link to="/events" className="btn btn--on-navy">Upcoming Sessions</Link>
            </div>
          </div>
          <Photo slot="fitness" eager sizes="(min-width: 1024px) 45vw, 100vw" />
        </div>
      </section>

      <section className="section" aria-labelledby="believe-title">
        <div className="wrap split">
          <h2 id="believe-title" className="major">Fitness is not a beauty competition.</h2>
          <div className="fit-intro prose">
            <p className="lead">We believe that every woman and girl, regardless of age, size, shape, colour, background or physical ability, deserves the opportunity to live a healthy, active and fulfilling life.</p>
            <p>Our programme is not about becoming thinner, looking like someone else or conforming to society’s definition of beauty. It is about becoming stronger, healthier, happier and more confident.</p>
            <p className="fit-motto">At NWIU, fitness is an expression of self-love.</p>
            <p><strong>Our vision:</strong> a global community of women and girls who embrace physical wellness, celebrate body diversity and make healthy living an enjoyable part of everyday life.</p>
          </div>
        </div>
      </section>

      <section className="section band-surface" aria-labelledby="do-title">
        <div className="wrap">
          <h2 id="do-title" className="major">What we do</h2>
          <ul className="fit-cards" role="list">
            {whatWeDo.map((w, i) => (
              <li key={w.title} className="fit-card">
                <span className="fit-card__num">{i + 1}</span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section fit-signature" aria-labelledby="sig-title">
        <div className="wrap fit-signature__grid">
          <div>
            <p className="opening__eyebrow opening__eyebrow--red">Our signature programme</p>
            <h2 id="sig-title" className="major">Move, Celebrate &amp; Connect</h2>
            <p className="fit-slogan" style={{ marginTop: 16 }}>One movement. <span>Different bodies.</span> One community.</p>
            <p className="lead" style={{ marginTop: 16 }}>Our signature group fitness experience brings together women and girls from different cultures, backgrounds, generations and body types to exercise, learn, encourage one another and celebrate what their bodies can do.</p>
            <ul className="fit-tick" role="list">{activities.map((a) => <li key={a}>{a}</li>)}</ul>
            <p style={{ marginTop: 24 }}><strong>Our message is simple:</strong> you do not need to look a certain way to take part. You only need the willingness to take a positive step towards your wellbeing.</p>
          </div>
          <Photo slot="fitnessSenior" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </section>

      <section className="section" aria-labelledby="four-title">
        <div className="wrap">
          <h2 id="four-title" className="major">Four ways we move together</h2>
          <ul className="fit-cards" role="list">
            {pillars.map((p, i) => (
              <li key={p.title} className="fit-card">
                <span className="fit-card__num">{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-surface" aria-labelledby="lect-title">
        <div className="wrap split">
          <div>
            <h2 id="lect-title" className="major">Our fitness lecture series</h2>
            <p className="lead" style={{ marginTop: 16 }}>We will invite qualified fitness instructors, nutrition professionals, healthcare educators and wellness advocates to lead these sessions.</p>
          </div>
          <table className="fit-table">
            <caption className="visually-hidden">Planned lecture topics</caption>
            <thead><tr><th scope="col">Topic</th><th scope="col">Focus</th></tr></thead>
            <tbody>{lectures.map(([t, f]) => <tr key={t}><td>{t}</td><td>{f}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="who-title">
        <div className="wrap fit-who">
          <Photo slot="together" sizes="(min-width: 1024px) 34vw, 100vw" />
          <div>
            <h2 id="who-title" className="major">Who can take part?</h2>
            <p className="lead" style={{ marginTop: 16 }}>Everyone is welcome. We want fitness to be welcoming, accessible and enjoyable, never intimidating.</p>
            <ul className="fit-tick" role="list">{who.map((w) => <li key={w}>{w}</li>)}</ul>
            <p style={{ marginTop: 24 }}>Join our <strong>community fitness sessions</strong> in person, or our <strong>online live sessions</strong> from anywhere in the world. Dates, online classes and registration details will be published on our <Link to="/events">events page</Link> and social media.</p>
          </div>
        </div>
      </section>

      <section className="band-dark on-dark section" aria-labelledby="phil-title">
        <div className="wrap fit-philosophy">
          <p className="opening__eyebrow">Our fitness philosophy</p>
          <h2 id="phil-title" className="display">We move because we love ourselves!</h2>
          <p className="fit-philosophy__sub">Not because we hate our bodies.</p>
          <p className="fit-philosophy__line">Different Bodies. Different Stories. One Healthy Community.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="join-title" id="join">
        <div className="wrap fit-join">
          <div className="prose">
            <h2 id="join-title" className="major">Join the movement</h2>
            <p className="lead">Whether you are a fitness enthusiast, a beginner, a qualified instructor, a wellness professional or simply a woman looking for a supportive community, there is a place for you.</p>
            <p className="fit-motto">Come and move with us. Learn with us. Grow with us.</p>
            <p>Your journey to a healthier lifestyle starts with one step. Register your interest and we will tell you about sessions near you and online.</p>
            <div className="fit-care" style={{ marginTop: 24 }}>
              <strong>Taking part safely</strong>
              <ul>
                <li>Sessions are led by qualified instructors and can be adapted to every ability and fitness level.</li>
                <li>Exercise within your own abilities and speak to a health professional first if you have a medical condition.</li>
                <li>No weight-loss pressure, body comparisons or appearance-based competitions. Ever.</li>
                <li>Girls under 18 take part in supervised, age-appropriate sessions; a parent or carer registers for them.</li>
                <li>We always ask permission before publishing photographs or videos of participants.</li>
              </ul>
            </div>
            <p className="fit-slogan" style={{ marginTop: 32 }}>Beautiful in every way. <span>Healthy in every move.</span></p>
          </div>
          <SmartForm
            kind="fitness"
            submitLabel="Register my interest"
            fields={[
              { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', inputMode: 'tel', optional: true, half: true },
              { name: 'location', label: 'Town or city, and country', autoComplete: 'address-level2', half: true },
              { name: 'joinAs', label: 'I would like to join as', type: 'select', options: ['A participant', 'A fitness instructor or wellness professional', 'A volunteer', 'A partner organisation'] },
              { name: 'format', label: 'How would you like to take part?', type: 'select', options: ['In-person sessions', 'Online live sessions', 'Both'] },
              { name: 'ageGroup', label: 'Age group', type: 'select', options: ['18 to 34', '35 to 54', '55 and over', 'I am a parent or carer registering a girl under 18'] },
              { name: 'notes', label: 'Anything we should know? (for example, activities you enjoy or adaptations you need)', type: 'textarea', maxLength: 2000, rows: 4, optional: true },
            ]}
            success={{ title: 'Welcome to NWIU Fit & Wellness.', body: <p>Thank you for registering your interest. We will be in touch with session dates in your area and online.</p> }}
          />
        </div>
      </section>
    </>
  );
}
