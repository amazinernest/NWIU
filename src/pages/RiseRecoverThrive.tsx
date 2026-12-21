import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { SmartForm } from '../components/SmartForm';

const ways = [
  { n: '01', title: 'Financial assistance', intro: 'For eligible women and girls whose circumstances and opportunities have been affected by appearance-based bullying and discrimination.', items: ['Educational grants and scholarships.', 'Assistance with vocational training and professional development.', 'Small business start-up grants.', 'Support for women seeking to rebuild their economic independence.', 'Emergency or recovery-related assistance where resources permit.'] },
  { n: '02', title: 'Emotional recovery and wellbeing', intro: 'Connecting beneficiaries with appropriate professional and community support to rebuild self-esteem, confidence and a sense of belonging.', items: ['Counselling and psychological support through qualified professionals.', 'Confidence and self-esteem development programmes.', 'Peer support and safe community spaces.', 'Recovery workshops and personal development programmes.'] },
  { n: '03', title: 'Education and career advancement', intro: 'Every woman and girl deserves the opportunity to fulfil her educational and professional ambitions.', items: ['Girls whose educational confidence has been affected by bullying.', 'Women seeking to return to education.', 'Women pursuing professional qualifications.', 'Career development, skills acquisition and employment opportunities.'] },
  { n: '04', title: 'Entrepreneurship and economic empowerment', intro: 'For women who desire financial independence.', items: ['Business mentorship.', 'Entrepreneurship training.', 'Small business grants, subject to available funding.', 'Business networking and development opportunities.', 'Access to potential sponsors and business partners.'] },
  { n: '05', title: 'Mentorship and life transformation', intro: 'Connecting beneficiaries with experienced women, professionals, entrepreneurs, educators and other mentors who can encourage and guide them towards their personal and professional ambitions.', items: [] },
];

const funds = [
  ['Education Support Fund', 'Scholarships, tuition assistance, learning materials and vocational training.'],
  ['Entrepreneurship Support Fund', 'Small business grants, business training, equipment and mentorship.'],
  ['Recovery and Wellbeing Fund', 'Access to counselling, emotional recovery programmes and wellbeing support.'],
  ['Career Advancement Fund', 'Professional qualifications, career mentoring, employment preparation and development.'],
  ['Special Assistance Fund', 'Individualised support for particularly vulnerable applicants whose circumstances require additional intervention.'],
];

const regardless = ['Country or geographical location.', 'Race, ethnicity or cultural background.', 'Age, subject to the programme’s safeguarding requirements.', 'Body shape, skin colour, physical features or disability.', 'Educational, social or economic background.'];

const journey = [['Humiliation', 'Confidence'], ['Exclusion', 'Belonging'], ['Disadvantage', 'Opportunity'], ['Abandoned dreams', 'Renewed possibilities']];

const safeguards = [
  'An independent support assessment committee.',
  'Clear eligibility and application criteria.',
  'A transparent process for awarding grants.',
  'Financial records and annual impact reporting.',
  'Safeguarding procedures, particularly for applicants under 18.',
  'Confidentiality and protection of applicants’ personal stories.',
  'Monitoring whether support is helping beneficiaries achieve their goals.',
];

const gallery: { src: string; alt: string; w: number; h: number }[] = [
  { src: 'women-04', alt: 'A large group of women of different ages and backgrounds smiling together outdoors', w: 720, h: 462 },
  { src: 'women-01', alt: 'Illustration of rows of women from many backgrounds holding hands', w: 720, h: 720 },
  { src: 'women-10', alt: 'Five women of different ages and ethnicities laughing together', w: 720, h: 732 },
  { src: 'women-03', alt: 'Women of different nations standing hand in hand in front of flags', w: 715, h: 482 },
  { src: 'women-05', alt: 'Illustration of women holding raised hands in front of a globe', w: 703, h: 720 },
  { src: 'women-12', alt: 'Women of different ages and backgrounds smiling arm in arm outdoors', w: 705, h: 478 },
  { src: 'women-08', alt: 'Seven young and older women, one wearing a hijab, posing together on a blue background', w: 720, h: 902 },
  { src: 'women-11', alt: 'Women and men in traditional dress from Africa and Asia standing together', w: 720, h: 481 },
  { src: 'women-07', alt: 'Illustration of women of many backgrounds holding hands in a circle', w: 706, h: 711 },
  { src: 'women-09', alt: 'Five smiling women of different ages and ethnicities embracing on a pink background', w: 665, h: 475 },
  { src: 'women-02', alt: 'Friends of different cultures in traditional clothing smiling against a brick wall', w: 720, h: 478 },
  { src: 'women-06', alt: 'A diverse group of people of different ages and ethnicities standing together', w: 686, h: 323 },
];

export function RiseRecoverThrive() {
  return (
    <>
      <Seo
        title="Rise, Recover & Thrive: NWIU Global Support and Empowerment Programme"
        description="Helping women and girls recover from appearance-based bullying, rebuild their confidence and pursue the future they deserve. Apply for support, donate, partner or volunteer as a mentor."
      />

      <section className="band-dark on-dark rrt-hero" aria-labelledby="page-title">
        <div className="wrap hi-wrap">
          <nav aria-label="Breadcrumb" className="crumb"><Link to="/get-involved" className="crumb__link"><span aria-hidden="true">←</span> Get Involved</Link></nav>
          <p className="sws-eyebrow">NWIU Global Support and Empowerment Programme</p>
          <h1 id="page-title" tabIndex={-1} className="display rrt-title">Rise, Recover <span>&amp;</span> Thrive</h1>
          <p className="hi-standfirst">Your appearance should never determine your opportunities, your worth or your future.</p>
          <div className="rrt-buttons">
            <Link to="/support-us" className="btn btn--primary">Donate to the initiative</Link>
            <a href="#apply" className="btn btn--light">Apply for support</a>
            <Link to="/get-involved/partner" className="btn btn--light">Become a partner</Link>
            <a href="#mentor" className="btn btn--light">Volunteer as a mentor</a>
          </div>
        </div>
      </section>

      <section className="section rrt-gallery-band" aria-labelledby="gallery-h">
        <div className="wrap">
          <h2 id="gallery-h" className="rrt-gallery__title">Every woman. Every girl. <span>Every country.</span></h2>
          <ul className="rrt-gallery" role="list">
            {gallery.map((g) => (
              <li key={g.src}><img src={`/photos/rrt/${g.src}.webp`} alt={g.alt} width={g.w} height={g.h} loading="lazy" decoding="async" /></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="why-h">
        <div className="wrap hi-wrap hi-intro">
          <h2 id="why-h" className="major">No woman or girl should have to abandon her dreams</h2>
          <div className="prose">
            <p className="lead">At No Woman Is Ugly (NWIU), we recognise that appearance-based bullying, body shaming, derogatory name-calling and discrimination can leave lasting effects on the lives of women and girls.</p>
            <p>For some, the experience has affected their self-esteem, confidence, education, employment opportunities, relationships, mental wellbeing and willingness to pursue their dreams. Some have withdrawn from society. Some have abandoned educational or career ambitions. Others continue to struggle with emotional wounds caused by years of humiliation, rejection and negative judgements about their physical appearance.</p>
            <p>We believe that no woman or girl should have to abandon her dreams because of how someone has made her feel about her appearance.</p>
            <p>Through the Rise, Recover &amp; Thrive Initiative, NWIU seeks to mobilise financial contributions, professional assistance, mentorship, educational opportunities and other resources to support women and girls affected by appearance-based bullying and discrimination around the world.</p>
            <p>Our mission is not simply to help them recover from painful experiences, but to empower them to move forward, rediscover their abilities, develop their potential and achieve their desired goals in life.</p>
          </div>
          <blockquote className="hi-position">
            <p className="hi-position__label">Our impact statement</p>
            <p>We do not want to stop at telling the world that no woman is ugly. We want to help women and girls who have been made to feel ugly rediscover their worth, reclaim their confidence and achieve the dreams they once thought were beyond their reach.</p>
          </blockquote>
        </div>
      </section>

      <section className="hi-sec hi-sec--tint" aria-labelledby="how-h">
        <div className="wrap hi-wrap">
          <p className="hi-num">How we support</p>
          <h2 id="how-h" className="major">Five ways we help women and girls move forward</h2>
          <div className="rrt-ways">
            {ways.map((w) => (
              <article key={w.n} className="rrt-way">
                <span className="rrt-way__n">{w.n}</span>
                <h3>{w.title}</h3>
                <p>{w.intro}</p>
                {w.items.length > 0 && <ul>{w.items.map((i) => <li key={i}>{i}</li>)}</ul>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="hi-sec" aria-labelledby="funds-h">
        <div className="wrap hi-wrap">
          <p className="hi-num">How the programme operates</p>
          <h2 id="funds-h" className="major">Five funding and support channels</h2>
          <ul className="rrt-funds">{funds.map(([t, d]) => <li key={t}><strong>NWIU {t}</strong><span>{d}</span></li>)}</ul>
        </div>
      </section>

      <section className="hi-sec hi-sec--tint" aria-labelledby="who-h">
        <div className="wrap hi-wrap rrt-who">
          <div>
            <p className="hi-num">Who can benefit?</p>
            <h2 id="who-h" className="major">Women and girls across the world</h2>
            <p className="lead">The programme is for women and girls who have experienced appearance-based bullying, body shaming, humiliation, derogatory name-calling or discrimination, and have experienced significant consequences as a result.</p>
            <p>Priority is given to applicants who show a genuine need for support and how their experiences have affected their wellbeing, education, economic circumstances or life opportunities.</p>
          </div>
          <div className="rrt-box">
            <p className="rrt-box__title">We welcome applications regardless of</p>
            <ul className="hi-ticks">{regardless.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band-dark on-dark rrt-commit" aria-labelledby="commit-h">
        <div className="wrap hi-wrap">
          <p className="hi-num">Our commitment</p>
          <h2 id="commit-h" className="major">Your past does not have to define your future</h2>
          <ul className="rrt-journey">
            {journey.map(([from, to]) => <li key={from}><span className="rrt-journey__from">From {from.toLowerCase()}</span><span aria-hidden="true">→</span><span className="rrt-journey__to">to {to.toLowerCase()}</span></li>)}
          </ul>
          <p className="rrt-commit__words">You are more than the names people have called you. You are more than the judgements people have made about your appearance. <strong>Your future is still worth pursuing.</strong></p>
        </div>
      </section>

      <section className="hi-sec" aria-labelledby="support-h">
        <div className="wrap hi-wrap">
          <p className="hi-num">Support the initiative</p>
          <h2 id="support-h" className="major">Your support can change someone’s future</h2>
          <div className="prose">
            <p className="lead">Your contribution can help a woman rebuild her confidence, help a girl continue her education, help an aspiring entrepreneur establish a business, or help someone access the support needed to begin again.</p>
            <p>Whether you are an individual, organisation, business, professional, philanthropist or charitable foundation, you can become part of this mission. Together, we can turn compassion into opportunity and support into transformation.</p>
          </div>
          <div className="rrt-sponsor">
            <p className="sws-eyebrow">Sponsor a Woman, Empower a Future</p>
            <p>Choose to sponsor an educational opportunity, vocational training, business development or recovery support. Beneficiaries are selected through a fair assessment process, with safeguarding and privacy protections.</p>
          </div>
          <div className="hi-actions rrt-actions">
            <div className="hi-action hi-action--yellow"><h3>Donate</h3><p>Give once or monthly to the initiative.</p><Link to="/support-us" className="btn btn--primary">Donate to the initiative</Link></div>
            <div className="hi-action"><h3>Become a partner</h3><p>Companies, foundations, universities and women’s organisations.</p><Link to="/get-involved/partner" className="btn btn--primary">Become a partner</Link></div>
            <div className="hi-action"><h3>Volunteer as a mentor</h3><p>Counsellors, trainers, professionals and entrepreneurs.</p><a href="#mentor" className="btn btn--primary">Volunteer as a mentor</a></div>
          </div>
        </div>
      </section>

      <section id="apply" className="hi-sec hi-sec--tint rrt-form" aria-labelledby="apply-h">
        <div className="wrap split">
          <div className="prose small">
            <p className="hi-num">Apply for support</p>
            <h2 id="apply-h" className="major">Tell us how we can help</h2>
            <p>Every application is read in confidence by a small team. Your story is never published or shared without your permission.</p>
            <h3 className="secondary">Please know</h3>
            <ul>
              <li>Financial assistance depends on available funding, verified need and published award criteria.</li>
              <li>Counselling is delivered or supervised by appropriately qualified professionals.</li>
              <li>If you are under 18, a parent or guardian must know about and agree to your application.</li>
              <li>This form is not an emergency service. If you are in danger or need urgent help, contact your local emergency services.</li>
            </ul>
          </div>
          <SmartForm
            kind="support"
            submitLabel="Send my application"
            fields={[
              { name: 'phone', label: 'Phone or WhatsApp number', type: 'tel', autoComplete: 'tel', inputMode: 'tel', optional: true, half: true },
              { name: 'country', label: 'Country', autoComplete: 'country-name', half: true },
              { name: 'ageGroup', label: 'Age group', type: 'select', options: ['Under 18', '18–24', '25–34', '35–44', '45 and over'], half: true },
              { name: 'fund', label: 'Which support do you need most?', type: 'select', options: ['Education support', 'Entrepreneurship support', 'Recovery and wellbeing', 'Career advancement', 'Special assistance', 'Mentorship', 'Not sure yet'], half: true },
              { name: 'experience', label: 'What happened, and how has it affected you?', type: 'textarea', maxLength: 3000, rows: 6, hint: 'Share only what you are comfortable sharing. For example your education, work, confidence, relationships or wellbeing.' },
              { name: 'goal', label: 'What would you like to achieve, and how could support help?', type: 'textarea', maxLength: 2000, rows: 4 },
              { name: 'guardian', label: 'Parent or guardian’s name and phone (if you are under 18)', optional: true },
              { name: 'guardianConsent', label: 'If I am under 18, my parent or guardian knows about and agrees to this application.', type: 'checkbox', optional: true },
              { name: 'understand', label: 'I understand that support depends on available funding and an assessment of my application.', type: 'checkbox' },
            ]}
            success={{ title: 'Thank you. Your application has reached us.', body: <><p>A member of the team will read it in confidence and contact you about the next step. This may take some time, as support depends on available funding.</p><p>You are more than the names people have called you. Your future is still worth pursuing.</p></> }}
          />
        </div>
      </section>

      <section id="mentor" className="hi-sec rrt-form" aria-labelledby="mentor-h">
        <div className="wrap split">
          <div className="prose small">
            <p className="hi-num">Volunteer as a mentor</p>
            <h2 id="mentor-h" className="major">Guide someone towards her goals</h2>
            <p>We are looking for experienced women, professionals, entrepreneurs, educators, counsellors and trainers who can encourage and guide beneficiaries.</p>
            <p>Mentors working with anyone under 18 will be asked for references and any background checks required where they live, as set out in our <Link to="/safeguarding">safeguarding approach</Link>.</p>
          </div>
          <SmartForm
            kind="mentor"
            submitLabel="Offer to mentor"
            fields={[
              { name: 'phone', label: 'Phone or WhatsApp number', type: 'tel', autoComplete: 'tel', inputMode: 'tel', optional: true, half: true },
              { name: 'location', label: 'Town or city, and country', half: true },
              { name: 'profession', label: 'Your profession or field', autoComplete: 'organization-title', half: true },
              { name: 'area', label: 'How would you like to help?', type: 'select', options: ['Career mentoring', 'Business mentoring', 'Education and study support', 'Counselling (qualified)', 'Confidence and personal development', 'Training or workshops', 'Other'], half: true },
              { name: 'experience', label: 'Tell us about your experience', type: 'textarea', maxLength: 2000, rows: 4 },
              { name: 'availability', label: 'How much time could you give?', type: 'select', options: ['A few hours a month', 'A few hours a week', 'For specific sessions', 'Not sure yet'] },
              { name: 'adult', label: 'I am 18 or over', type: 'checkbox' },
            ]}
            success={{ title: 'Thank you for offering to mentor.', body: <p>Your offer has reached us. We will be in touch as the mentoring programme matches people in your area or field.</p> }}
          />
        </div>
      </section>

      <section className="hi-sec hi-sec--tint" aria-labelledby="gov-h">
        <div className="wrap hi-wrap">
          <p className="hi-num">Governance and safeguarding</p>
          <h2 id="gov-h" className="major">How we keep the programme fair and safe</h2>
          <ul className="hi-ticks">{safeguards.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </section>

      <section className="band-dark on-dark sws-close" aria-label="Rise, Recover, Thrive">
        <div className="wrap">
          <p className="sws-close__big">Rise. Recover. Thrive.</p>
          <p className="sws-close__line sws-close__line--yellow">No Woman Is Ugly: every woman deserves dignity, opportunity and a future.</p>
          <div className="rrt-buttons rrt-buttons--center">
            <Link to="/support-us" className="btn btn--primary">Donate to the initiative</Link>
            <a href="#apply" className="btn btn--light">Apply for support</a>
          </div>
        </div>
      </section>
    </>
  );
}
