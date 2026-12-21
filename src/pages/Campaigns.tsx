import { Link, Navigate } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { ComplimentSwitch } from '../components/Compliment';
import { StopStereotype } from './Home';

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
            <div className="actions"><Link to="/stand-with-us" className="btn btn--light">Take the Pledge</Link></div>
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
  return <Navigate to="/stand-with-us" replace />;
}
