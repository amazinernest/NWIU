import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';

export function NotFound() {
  return (
    <section className="notfound section" aria-labelledby="page-title">
      <Seo title="Page not found" noindex />
      <div className="wrap">
        <h1 id="page-title" tabIndex={-1} className="notfound__title display" style={{ color: 'var(--plum)' }}>
          We can’t find that page.
        </h1>
        <p className="lead" style={{ marginTop: 24, maxWidth: '46ch' }}>
          The link may be old, or the page may have moved. Everything else is where you left it.
        </p>
        <ul className="ledger" role="list" style={{ maxWidth: 640 }}>
          {[
            ['/', 'Homepage', 'Start again from the beginning'],
            ['/beautiful-faces', 'Beautiful Faces', 'Stories from women, approved by the women who wrote them'],
            ['/campaigns/pledge', 'Take the Pledge', 'Compliment, don’t compare'],
            ['/contact', 'Contact', 'Tell us which link brought you here'],
          ].map(([to, t, d]) => (
            <li key={to}><Link to={to} className="ledger__row"><span className="ledger__term">{t}</span><span className="ledger__desc">{d}</span><span className="ledger__arrow" aria-hidden="true">→</span></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
