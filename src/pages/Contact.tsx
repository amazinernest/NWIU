import { useSearchParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { SmartForm } from '../components/SmartForm';
import { site } from '../content/site';

export function Contact() {
  const [params] = useSearchParams();
  const removal = params.get('topic') === 'removal';
  return (
    <>
      <Seo title="Contact" description="Contact the No Woman Is Ugly Movement, or ask us to remove content you shared." />
      <PageHeader title={removal ? 'Ask us to remove your content' : 'Contact us'}
        standfirst={removal ? 'If you shared a story, photograph or pledge and want it changed or removed, tell us here. We will confirm by email once it is done.' : 'Questions, ideas, press, speaking invitations or something else. A person reads every message.'} />
      <section className="section--tight">
        <div className="wrap split">
          <div className="prose">
            <h2 className="secondary" style={{ marginTop: 0 }}>Write to us directly</h2>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <h2 className="secondary">Follow the movement</h2>
            <ul>{site.social.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}, {s.handle}<span className="visually-hidden"> (opens in a new tab)</span></a></li>)}</ul>
            <p className="small muted">If you or someone else is in immediate danger, contact your local emergency services. We are not a crisis service.</p>
          </div>
          {removal ? (
            <SmartForm
              key="removal"
              kind="removal"
              submitLabel="Send removal request"
              fields={[
                { name: 'what', label: 'What would you like removed?', type: 'select', options: ['My story', 'My photograph', 'My pledge', 'Something else'] },
                { name: 'where', label: 'Link or title, if you have it', optional: true },
                { name: 'details', label: 'Anything else we should know', type: 'textarea', optional: true, maxLength: 2000, rows: 4, hint: 'Use the email address you submitted with, so we can confirm it is you.' },
              ]}
              success={{ title: 'Your request has reached us.', body: <p>We will act on it as quickly as we can, and within 30 days at most, and email you when it is done.</p> }}
            />
          ) : (
            <SmartForm
              key="contact"
              kind="contact"
              submitLabel="Send message"
              fields={[
                { name: 'topic', label: 'What is it about?', type: 'select', options: ['General question', 'Press and media', 'Speaking or events', 'Schools and education', 'Partnerships', 'Website or accessibility', 'Something else'] },
                { name: 'message', label: 'Your message', type: 'textarea', maxLength: 3000 },
              ]}
              success={{ title: 'Thank you. Your message has reached us.', body: <p>We aim to reply within ten working days.</p> }}
            />
          )}
        </div>
      </section>
    </>
  );
}
