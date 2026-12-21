import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { site } from '../content/site';

const PAGE_PATH = '/education/hidden-impact';
const PAGE_URL = site.url.replace(/\/$/, '') + PAGE_PATH;
const SHARE_TEXT = 'The hidden impact of appearance-based stereotypes and body shaming on women and girls. Read the research from the No Woman Is Ugly Movement:';

const contents = [
  ['what', 'What are appearance-based stereotypes and body shaming?'],
  ['research', 'What does research tell us?'],
  ['consequences', 'The hidden consequences'],
  ['why', 'Why women and girls face beauty pressure'],
  ['worth', 'Appearance is not a measure of worth'],
  ['society', 'Everyone has a responsibility'],
  ['differently', 'What can we do differently?'],
  ['nwiu', 'What NWIU is doing'],
  ['vision', 'Our vision'],
  ['join', 'Join the movement'],
  ['references', 'Research and references'],
] as const;

const forms = [
  ['Facial appearance discrimination', 'Mocking someone’s nose, lips, teeth, eyes, facial structure, complexion or other facial features.'],
  ['Body-size discrimination', 'Ridiculing someone for being slim, overweight, short, tall or having a particular body shape.'],
  ['Colourism and skin-tone discrimination', 'Treating individuals as more or less attractive, desirable or valuable because of their skin colour or complexion.'],
  ['Age-related appearance judgement', 'Making women feel less valued or respected because of ageing, wrinkles or changes in their physical appearance.'],
  ['Beauty-standard discrimination', 'Promoting the belief that only women who meet particular cultural, social or media-driven beauty standards deserve admiration or acceptance.'],
  ['Appearance-based bullying', 'Repeatedly insulting, teasing, excluding or intimidating someone because of how they look.'],
  ['Digital body shaming', 'Using social media, photographs, videos, comments, memes and online comparisons to ridicule or embarrass people because of their appearance.'],
];

const stats = [
  { n: '15.3%', text: 'of students who had experienced bullying reported being made fun of because of how their face or body looked.', src: 'UNESCO, 2019', note: 'Global analysis of school bullying.' },
  { n: '53%', text: 'of girls and young women aged 11–21 said their body image or weight negatively affected their mental health.', src: 'Girlguiding, 2025', note: 'UK Girls’ Attitudes Survey.' },
  { n: '74%', text: 'of girls and young women aged 11–21 felt that they needed to lose weight.', src: 'Girlguiding, 2025', note: 'UK Girls’ Attitudes Survey.' },
  { n: '32%', text: 'of teenage girls who already felt bad about their bodies said Instagram made them feel worse.', src: 'UNESCO, 2024', note: 'Citing research by Facebook. This is not 32% of all teenage girls.' },
];

const consequences = [
  ['Loss of self-esteem and confidence', 'Repeated negative comments can influence how women and girls perceive themselves. Some may begin to question their attractiveness, abilities, social acceptance and personal worth.'],
  ['Anxiety and emotional distress', 'Fear of being laughed at, compared with others or publicly humiliated can create emotional pressure. Some individuals may become excessively concerned about how others perceive them.'],
  ['Social withdrawal and isolation', 'Women and girls who have experienced appearance-based ridicule may avoid social gatherings, photographs, public speaking, relationships or other situations where they fear being judged.'],
  ['Negative body image', 'Repeated exposure to unrealistic beauty expectations and derogatory comments can contribute to dissatisfaction with physical appearance and an unhealthy preoccupation with perceived imperfections.'],
  ['Unhealthy attempts to change appearance', 'Some individuals may feel pressured to pursue extreme dieting, unsafe weight-control practices or unnecessary cosmetic procedures in an attempt to gain acceptance or avoid criticism.'],
  ['Educational and professional limitations', 'Fear of judgement and humiliation may affect confidence in participating in classroom discussions, interviews, workplace activities, leadership opportunities and public engagements.'],
  ['Loss of belonging and social participation', 'When appearance becomes a condition for acceptance, individuals may feel excluded from friendships, relationships, communities and social opportunities.'],
];

const reinforcers = [
  'Traditional cultural beliefs about feminine beauty.',
  'Social media influencers and celebrity culture.',
  'Advertising and commercial beauty industries.',
  'Peer pressure and social comparisons.',
  'Discriminatory language and everyday conversations.',
  'Family and community expectations.',
  'Entertainment and media representations.',
  'Online harassment and appearance-based bullying.',
];

const notWorth = [
  'Her skin colour or complexion.',
  'Her body size, weight or shape.',
  'Her height or physical proportions.',
  'Her facial features.',
  'Her age or the signs of ageing.',
  'Her disability or physical differences.',
  'Whether she conforms to popular beauty standards.',
];

const roles = [
  ['Parents and families', 'Encourage children to appreciate differences, avoid negative comparisons and develop confidence based on their individuality and abilities.'],
  ['Schools and educational institutions', 'Establish clear anti-bullying policies, educate pupils about body shaming and provide safe reporting and support systems.'],
  ['Employers and organisations', 'Promote respectful environments where professional ability and contribution are not undermined by appearance-related stereotypes.'],
  ['Social media users', 'Stop sharing humiliating comments, mocking photographs, offensive memes and content that promotes harmful beauty comparisons.'],
  ['Media and advertisers', 'Represent women and girls with greater diversity and avoid presenting narrow physical standards as the only acceptable form of beauty.'],
  ['Men and boys', 'Become active allies by challenging derogatory language, refusing to participate in appearance-based bullying and promoting respect in everyday conversations.'],
  ['Women and girls', 'Support one another, celebrate diversity and refuse to make another person’s appearance the subject of humiliation.'],
];

const insteadOf = [
  ['She is ugly', 'Say nothing derogatory about her appearance.'],
  ['She needs to lose weight', 'Respect her body and personal choices.'],
  ['Why does she look like that?', 'Recognise that physical differences are part of human diversity.'],
  ['She is not beautiful enough', 'Stop making beauty a condition for acceptance.'],
  ['Look at her face or body', 'Treat people with the same dignity you expect for yourself.'],
];

const priorities = [
  ['Public awareness and education', 'Sharing research, educational resources, public campaigns and messages that challenge appearance-based stereotypes and body shaming.'],
  ['School and youth engagement', 'Encouraging educational programmes that help young people understand respect, diversity, confidence, inclusion and the consequences of appearance-based bullying.'],
  ['Positive body image and self-esteem', 'Promoting self-acceptance, healthy self-perception and appreciation of individual differences.'],
  ['Community engagement', 'Bringing individuals, families, institutions, community leaders and organisations together to challenge harmful beauty expectations.'],
  ['Digital advocacy', 'Using social media and online platforms to discourage derogatory language, encourage positive communication and amplify messages of respect.'],
  ['Support and empowerment', 'Working towards opportunities for women and girls affected by appearance-based bullying and humiliation to access appropriate emotional support, guidance, mentoring and opportunities for personal development.'],
  ['Global participation', 'Building an international community of supporters who believe that every woman and girl deserves dignity and respect, regardless of her physical appearance.'],
];

const ways = [
  'Publicly standing against calling women and girls ugly.',
  'Challenging appearance-based insults and bullying.',
  'Sharing NWIU educational campaigns.',
  'Promoting positive body image and self-esteem.',
  'Supporting women and girls who have experienced humiliation.',
  'Encouraging schools and organisations to adopt respectful practices.',
  'Partnering with NWIU in awareness and empowerment initiatives.',
];

function ShareKnowledge() {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(`${SHARE_TEXT} ${PAGE_URL}`);
  const url = encodeURIComponent(PAGE_URL);
  async function copy() {
    try { await navigator.clipboard.writeText(PAGE_URL); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { window.prompt('Copy this link:', PAGE_URL); }
  }
  return (
    <div className="sws-share">
      <a className="sws-share__btn sws-share__btn--wa" href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className="sws-share__btn" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className="sws-share__btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a className="sws-share__btn" href={`https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${url}`} target="_blank" rel="noopener noreferrer">X</a>
      <button type="button" className="sws-share__btn" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
    </div>
  );
}

function Section({ id, n, title, children, tint }: { id: string; n: number; title: string; children: React.ReactNode; tint?: boolean }) {
  return (
    <section id={id} className={`hi-sec${tint ? ' hi-sec--tint' : ''}`} aria-labelledby={`${id}-h`}>
      <div className="wrap hi-wrap">
        <p className="hi-num" aria-hidden="true">{String(n).padStart(2, '0')}</p>
        <h2 id={`${id}-h`} className="major">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function HiddenImpact() {
  return (
    <>
      <Seo
        title="The Hidden Impact of Appearance-Based Stereotypes and Body Shaming"
        description="What research tells us about appearance-based stereotypes and body shaming, their effects on women and girls, and what everyone can do. A global call for dignity, inclusion and respect."
        type="article"
      />

      <section className="band-dark on-dark hi-hero" aria-labelledby="page-title">
        <div className="wrap hi-wrap">
          <nav aria-label="Breadcrumb" className="crumb"><Link to="/education" className="crumb__link"><span aria-hidden="true">←</span> Education &amp; Awareness</Link></nav>
          <p className="sws-eyebrow">Education &amp; Awareness</p>
          <h1 id="page-title" tabIndex={-1} className="display hi-title">The Hidden Impact of Appearance-Based Stereotypes and Body Shaming</h1>
          <p className="hi-standfirst">Understanding the effects on women and girls: a global call for dignity, inclusion and respect.</p>
          <div className="hi-cta">
            <a href="#research" className="btn btn--primary">See the research</a>
            <Link to="/stand-with-us" className="btn btn--light">Take a stand</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="intro-h">
        <div className="wrap hi-wrap hi-intro">
          <h2 id="intro-h" className="major">When appearance becomes a reason for discrimination</h2>
          <div className="prose">
            <p className="lead">Across societies, women and girls continue to experience judgement, ridicule, humiliation and discrimination because of their physical appearance. From the classroom to the workplace, from social gatherings to online platforms, individuals are frequently subjected to comments, labels, comparisons and stereotypes about their faces, skin colour, body size, height, weight, facial features, age and other physical characteristics.</p>
            <p>What may be dismissed as a joke, casual observation or personal opinion can have consequences far beyond the moment in which the words are spoken.</p>
            <p>Calling a woman ugly, mocking a girl’s body, making derogatory comments about someone’s skin colour, comparing women’s physical features or suggesting that someone is less attractive than another person can undermine confidence, damage self-esteem and create feelings of shame, rejection and exclusion.</p>
            <p>These experiences are not simply about beauty or personal preferences. They raise important questions about human dignity, equality, social inclusion and the right of every woman and girl to participate fully in society without being humiliated because of how she looks.</p>
            <p>The No Woman Is Ugly Movement (NWIU) recognises that appearance-based judgement is a social issue that deserves greater public attention, education and collective action.</p>
          </div>
          <blockquote className="hi-position">
            <p className="hi-position__label">Our position is simple</p>
            <p>No woman or girl should be made to feel inferior, unwanted, unworthy or less deserving of respect because of her physical appearance.</p>
          </blockquote>
          <nav className="hi-toc" aria-label="On this page">
            <p className="hi-toc__label">On this page</p>
            <ol>{contents.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
          </nav>
        </div>
      </section>

      <Section id="what" n={1} title="What are appearance-based stereotypes and body shaming?" tint>
        <div className="hi-defs">
          <div><h3>Appearance-based stereotypes</h3><p>Occur when assumptions, expectations or judgements are made about a person’s character, intelligence, ability, social value or worth based on physical characteristics.</p></div>
          <div><h3>Body shaming</h3><p>The act of criticising, mocking, insulting, ridiculing or humiliating someone because of the appearance or characteristics of their body.</p></div>
        </div>
        <p className="hi-sub">These behaviours can take different forms:</p>
        <ul className="hi-cards">{forms.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
        <p>These behaviours can occur between strangers, friends, family members, classmates, colleagues, romantic partners and even within communities that should provide support and acceptance.</p>
      </Section>

      <Section id="research" n={2} title="What does research tell us about women and girls?">
        <p className="lead">Research from international organisations and UK institutions shows that appearance-related pressures are not isolated experiences. They are significant concerns affecting the wellbeing of children, adolescents and adults.</p>
        <ul className="hi-stats">
          {stats.map((s) => (
            <li key={s.n}>
              <span className="hi-stats__n">{s.n}</span>
              <span className="hi-stats__t">{s.text}</span>
              <span className="hi-stats__src">{s.src}. {s.note}</span>
            </li>
          ))}
        </ul>
        <div className="prose hi-research">
          <h3>A. Physical appearance and bullying</h3>
          <p>UNESCO’s research on school violence and bullying identifies physical appearance as a major reason students experience bullying. This shows that appearance-based ridicule is not merely an occasional disagreement between students. It is a recognised dimension of bullying that can undermine a young person’s experience of education, friendship and social belonging.</p>
          <h3>B. Body image and mental health</h3>
          <p>Girlguiding’s 2025 finding is an important indication of the emotional burden associated with appearance and weight pressures among young women.</p>
          <h3>C. Pressure to change physical appearance</h3>
          <p>The same survey raises questions about the pressures young women experience regarding body size, acceptance and perceived beauty expectations. It also highlights the importance of helping girls develop confidence and a healthy relationship with their bodies without feeling compelled to meet unrealistic standards.</p>
          <h3>D. Social media and appearance comparison</h3>
          <p>The Instagram finding must be understood in its proper context: it concerns teenage girls with existing body-image concerns, not all teenage girls who use Instagram. Image-centred platforms can expose young people to carefully selected photographs, beauty filters, edited images and repeated comparisons that may influence how they evaluate their own appearance.</p>
          <h3>E. Body image and psychological wellbeing</h3>
          <p>The UK’s Mental Health Foundation explains that body-image concerns are associated with psychological distress, poorer quality of life, depressive symptoms and unhealthy eating behaviours. Its research also highlights the importance of positive body image, self-acceptance and respect for one’s body.</p>
          <p><strong>Taken together, these findings show why appearance-related discrimination should be treated as a matter of social wellbeing, education, dignity and inclusion.</strong></p>
        </div>
      </Section>

      <Section id="consequences" n={3} title="The hidden consequences of appearance-based discrimination" tint>
        <p className="lead">The consequences may not always be visible to other people. A person may continue attending school, working, socialising and carrying out everyday responsibilities while privately struggling with the effects of repeated criticism.</p>
        <ol className="hi-list">{consequences.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol>
        <p className="hi-caveat">Not every woman or girl will experience these consequences in the same way. Individual experiences differ, and appearance-related mistreatment does not automatically cause a mental health condition. Nevertheless, its potential effects deserve serious attention.</p>
        <p className="hi-help"><strong>If this is affecting you,</strong> you do not have to carry it alone. Talk to someone you trust, such as a friend, family member, teacher or faith leader, or speak to a doctor or counsellor.</p>
      </Section>

      <Section id="why" n={4} title="Why are women and girls particularly exposed to beauty pressure?">
        <div className="prose">
          <p className="lead">Women and girls frequently encounter social expectations that place considerable importance on physical attractiveness.</p>
          <p>In different societies and cultures, particular skin tones, body shapes, facial features, hairstyles, ages and clothing styles may be promoted as more desirable than others. These expectations can be reinforced by:</p>
        </div>
        <ul className="hi-chips">{reinforcers.map((r) => <li key={r}>{r}</li>)}</ul>
        <div className="prose">
          <p>The problem is not that people have individual preferences about beauty. The problem arises when personal preferences become instruments for humiliation, exclusion, discrimination or the denial of another person’s dignity.</p>
          <p><strong>No single physical appearance should become the universal standard by which women’s value is measured.</strong></p>
        </div>
      </Section>

      <section id="worth" className="band-dark on-dark hi-worth" aria-labelledby="worth-h">
        <div className="wrap hi-wrap">
          <p className="hi-num" aria-hidden="true">05</p>
          <h2 id="worth-h" className="major">Appearance is not a measure of human worth</h2>
          <p className="lead">A woman’s worth is not determined by:</p>
          <ul className="hi-worth__list">{notWorth.map((w) => <li key={w}>{w}</li>)}</ul>
          <p>Women are individuals with intelligence, abilities, ambitions, experiences, talents, relationships, contributions and aspirations. A woman should be recognised for her humanity, character, achievements and individuality, rather than reduced to an assessment of her physical appearance.</p>
          <p>The same principle applies to adolescent girls, who deserve to develop their identities without being burdened by unnecessary appearance-related judgement.</p>
        </div>
      </section>

      <Section id="society" n={6} title="The role of society: everyone has a responsibility">
        <p className="lead">Ending appearance-based discrimination requires more than encouraging individuals to become confident. It requires changing the attitudes, language and behaviours that normalise humiliation.</p>
        <ul className="hi-cards hi-cards--roles">{roles.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
      </Section>

      <Section id="differently" n={7} title="What can we do differently?" tint>
        <p className="lead">Positive social change begins with everyday decisions.</p>
        <ul className="hi-instead">
          {insteadOf.map(([bad, good]) => (
            <li key={bad}>
              <span className="hi-instead__bad"><span className="hi-instead__tag">Instead of saying</span>“{bad}”</span>
              <span className="hi-instead__good">{good}</span>
            </li>
          ))}
        </ul>
        <div className="prose">
          <p>NWIU promotes a culture of respect, empathy, inclusion and responsible communication.</p>
          <p><strong>Our message is not that people must agree on what is beautiful. It is that nobody should be insulted, humiliated or excluded because another person does not consider them beautiful.</strong></p>
        </div>
      </Section>

      <Section id="nwiu" n={8} title="What is the No Woman Is Ugly Movement doing?">
        <div className="prose">
          <p className="lead">NWIU is a social awareness and advocacy movement committed to promoting positive body image, self-esteem, dignity, confidence and social inclusion among women and adolescent girls.</p>
          <p>We seek to challenge the language, assumptions and behaviours that make women and girls feel inferior because of their physical appearance. Our work is built around the following priorities:</p>
        </div>
        <ul className="hi-cards">{priorities.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
      </Section>

      <Section id="vision" n={9} title="Our vision for a more inclusive world" tint>
        <div className="prose hi-vision">
          <p className="lead">We envision a world where every woman and girl is valued, respected and celebrated for who she is, not judged by how she looks.</p>
          <p>A world where girls can attend school without being mocked because of their physical features.</p>
          <p>A world where women can participate in employment, leadership, relationships and public life without being reduced to beauty assessments.</p>
          <p>A world where differences in skin colour, body shape, facial features, age and physical characteristics are not treated as reasons for discrimination.</p>
          <p>A world where compliments do not require comparisons, and where respect is not conditional on attractiveness.</p>
          <p>This change requires collective responsibility. Individuals, families, schools, communities, organisations, governments and social media platforms all have a role to play.</p>
        </div>
      </Section>

      <Section id="join" n={10} title="Join the movement: become part of the change">
        <div className="prose">
          <p className="lead">The No Woman Is Ugly Movement invites people across countries, cultures, races, generations and backgrounds to stand together against appearance-based humiliation and discrimination.</p>
          <p><strong>You do not need to be a woman to support this cause.</strong> Men, boys, parents, educators, professionals, community leaders and organisations are welcome as allies.</p>
          <p>You can support the movement by:</p>
        </div>
        <ul className="hi-ticks">{ways.map((w) => <li key={w}>{w}</li>)}</ul>

        <div className="hi-actions">
          <div className="hi-action">
            <h3>Share this knowledge</h3>
            <p>Send this research to your family, school, workplace or community.</p>
            <ShareKnowledge />
          </div>
          <div className="hi-action">
            <h3>Share your experience</h3>
            <p>If you have been affected, you can tell your story safely. Sharing is optional, and nothing is published without your agreement.</p>
            <Link to="/share-your-story" className="btn btn--primary">Share your story</Link>
          </div>
          <div className="hi-action hi-action--yellow">
            <h3>Take a stand</h3>
            <p>Add your voice to our international public support pledge.</p>
            <Link to="/stand-with-us" className="btn btn--primary">Make your declaration</Link>
          </div>
        </div>
      </Section>

      <section className="band-dark on-dark sws-close" aria-label="Our declaration">
        <div className="wrap">
          <p className="hi-num" aria-hidden="true">Our declaration</p>
          <p className="sws-close__big">No Woman Is Ugly. All Women Deserve Respect.</p>
          <p className="sws-close__line sws-close__line--yellow">Compliment, Don’t Compare.</p>
          <p className="sws-close__line">Share Hope, Not Despair.</p>
          <p className="sws-close__small">Promoting positive body image, self-esteem and social inclusion among women and adolescent girls.</p>
          <p className="sws-close__small">Join the movement. Share the message. Become an ally.</p>
        </div>
      </section>

      <Section id="references" n={11} title="Research and references">
        <ol className="hi-refs">
          <li>UNESCO (2019). <a href="https://www.unicef.org/media/66496/file/behind-the-numbers.pdf" target="_blank" rel="noopener noreferrer"><em>Behind the Numbers: Ending School Violence and Bullying</em></a>. UNESCO.</li>
          <li>Girlguiding (2025). <a href="https://www.girlguiding.org.uk/girlsattitudes/" target="_blank" rel="noopener noreferrer"><em>Girls’ Attitudes Survey 2025</em></a>.</li>
          <li>UNESCO (2024). <a href="https://news.un.org/en/story/2024/04/1149021" target="_blank" rel="noopener noreferrer">New UNESCO report warns social media affects girls’ well-being, learning and career choices</a>.</li>
          <li>Mental Health Foundation (UK). <em>Body Image: How We Think and Feel About Our Bodies</em>, and related research.</li>
        </ol>
        <p className="hi-caveat">These findings are drawn from different studies, populations and survey methods. They should not be read as a single global prevalence estimate, or as proof that every appearance-related experience produces the same outcome.</p>
      </Section>
    </>
  );
}
