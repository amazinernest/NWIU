import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { ComplimentSwitch } from '../components/Compliment';
import { PledgeForm } from '../components/PledgeForm';
import { StopStereotype } from './Home';
import { compliments } from '../content/site';

export function Campaigns() {
  return (
    <>
      <Seo title="Campaigns" description="Compliment, Don’t Compare and Stop the Stereotype: the two campaigns of the No Woman Is Ugly Movement." />
      <PageHeader title="Two campaigns, one habit to change." standfirst="Most appearance-based harm is spoken. Our campaigns work on the words: the comparisons people make without thinking, and the stereotypes that decide who is taken seriously." />
      <section className="compare band-dark on-dark" aria-labelledby="c1">
        <div className="wrap compare__grid section">
          <h2 id="c1" className="compare__title display">Compliment,<br />Don’t Compare.</h2>
          <div className="compare__switch"><ComplimentSwitch /></div>
          <div className="compare__pledge prose">
            <p className="lead">Comparison is the most common way appearance-based judgement is passed on, especially within families. This campaign asks people to notice it, and to replace it with something specific and true.</p>
            <p>It runs through social media, school sessions and community events, and starts with a personal pledge.</p>
            <div className="actions"><Link to="/campaigns/pledge" className="btn btn--light">Take the Pledge</Link></div>
          </div>
        </div>
      </section>
      <StopStereotype asPage />
      <section className="section" aria-labelledby="c-how">
        <div className="wrap split">
          <h2 id="c-how" className="statement statement--xl">How you can carry a campaign</h2>
          <dl className="def-list">
            <div><dt>Say it differently</dt><dd>Use the examples above at home this week. Notice how often comparison comes up.</dd></div>
            <div><dt>Share it</dt><dd>Follow and share the campaign on our social channels. Use the words, not just the hashtag.</dd></div>
            <div><dt>Bring it to a group</dt><dd>Ask us about a session for your school, faith group or workplace through the <Link to="/education/school-partnerships">partnership form</Link>.</dd></div>
            <div><dt>Represent it</dt><dd><Link to="/get-involved/ambassador">Become an ambassador</Link> and lead the campaign where you live.</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}

export function Pledge() {
  return (
    <>
      <Seo title="Take the Pledge" description="Pledge to speak about women and girls with respect, challenge appearance-based stereotypes and celebrate individuality without comparison." />
      <section className="band-dark on-dark" aria-labelledby="page-title">
        <div className="wrap section compare__grid">
          <div style={{ gridColumn: '1 / -1' }}>
            <nav aria-label="Breadcrumb" className="crumb"><Link to="/campaigns" className="crumb__link"><span aria-hidden="true">←</span> Campaigns</Link></nav>
            <h1 id="page-title" tabIndex={-1} className="compare__title display">Take the Pledge</h1>
          </div>
          <div className="compare__switch prose">
            <p className="lead">Joining the movement starts with a promise about how you speak. It takes a minute, it is private, and you do not have to give us your email.</p>
            <p>What happens to your pledge: we store the date, and your first name and country if you add them, so we can count genuine pledges. We never publish names. You can ask us to delete it at any time.</p>
          </div>
          <div className="compare__pledge"><PledgeForm tone="dark" /></div>
        </div>
      </section>
      <section className="section" aria-labelledby="examples">
        <div className="wrap">
          <h2 id="examples" className="major">What it sounds like in practice</h2>
          <dl className="def-list" style={{ marginTop: 32 }}>
            {compliments.map((c) => (
              <div key={c.instead}><dt className="muted" style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--fs-body)', fontWeight: 400 }}>Instead of “{c.instead}”</dt><dd className="italic-serif lead" style={{ color: 'var(--navy)' }}>“{c.try}”</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
