import type { Collections, CollectionName, SiteSettings, AdminUser } from './types';

/**
 * Starting content for a fresh install. Nothing public is invented: there are no
 * stories, events, releases or published articles. Resources are listed as
 * "in development" because the brief commits to them; the one article is a draft
 * for the team to edit and approve.
 */
export function seed(): { [K in CollectionName]: Collections[K][] } & { settings: SiteSettings; session: AdminUser | null } {
  const t = '2026-12-01T09:00:00.000Z';
  return {
    stories: [],
    storySubmissions: [],
    articles: [
      {
        id: 'a-draft-language',
        slug: 'the-language-we-use-around-young-girls',
        title: 'The language we use around young girls',
        standfirst: 'Children rarely remember the lesson. They remember the remark about their nose, their skin or their size, and who said it.',
        author: 'No Woman Is Ugly Movement',
        status: 'draft',
        createdAt: t,
        body: [
          'Ask a room of adult women when they first learned that their appearance was being judged, and most can name an age. Many can name the person, the place and the exact words.',
          'Most of those words were not meant to wound. They were said in passing, by an aunt at a wedding, a teacher taking a register, a friend comparing school photographs. That is what makes them hard to challenge: nobody thinks of themselves as the person who said something unkind.',
          '## Comparison is the habit to break',
          'Much of the harm comes from comparison rather than insult. “She is the pretty one” quietly tells her sister what she is not. “You have your father’s nose” can become a sentence a girl repeats to herself in the mirror for years.',
          'Replacing comparison is simpler than it sounds. Notice something specific about the child in front of you: her curiosity, how hard she worked, how she looked after a younger cousin. Say it without reference to anyone else.',
          '## What adults can do this week',
          'Listen for comparison in your own speech, and in the speech of the adults around the children you care for. When you hear it, offer the alternative out loud, kindly. Children learn more from the correction than from the original remark.',
          'Draft for review. Add sources, a byline and a featured image before publishing.',
        ].join('\n\n'),
      },
    ],
    events: [],
    resources: [
      { id: 'r1', title: 'Classroom conversation guide: words that stay with us', description: 'A 40-minute lesson plan for ages 9 to 13 on how remarks about appearance affect self-esteem, with discussion prompts and a closing activity.', audience: ['Teachers', 'Schools'], format: 'Lesson plan (PDF)', inDevelopment: true, status: 'published', createdAt: t },
      { id: 'r2', title: 'Compliment, Don’t Compare activity cards', description: 'Printable cards that pair a common comparison with a specific compliment, for use in assemblies, youth groups and at home.', audience: ['Young people', 'Youth organisations', 'Parents and carers'], format: 'Printable cards (PDF)', inDevelopment: true, status: 'published', createdAt: t },
      { id: 'r3', title: 'Talking with your daughter about appearance', description: 'A short guide for parents and carers on responding when a child comes home upset about something said about how she looks.', audience: ['Parents and carers'], format: 'Guide (PDF)', inDevelopment: true, status: 'published', createdAt: t },
      { id: 'r4', title: 'Workshop outline for youth leaders', description: 'A facilitator outline for a 90-minute workshop on stereotypes, identity and respect for difference.', audience: ['Youth organisations'], format: 'Facilitator outline', inDevelopment: true, status: 'published', createdAt: t },
      { id: 'r5', title: 'School policy checklist on appearance-based bullying', description: 'A checklist school leaders can use to review how their anti-bullying policy covers remarks about appearance, skin colour, size and disability.', audience: ['Schools'], format: 'Checklist (PDF)', inDevelopment: true, status: 'published', createdAt: t },
    ],
    releases: [],
    enquiries: [],
    pledges: [],
    subscribers: [],
    donations: [],
    admins: [
      { id: 'u-owner', email: 'owner@demo.invalid', name: 'Demo owner', role: 'owner' },
      { id: 'u-editor', email: 'editor@demo.invalid', name: 'Demo editor', role: 'editor' },
      { id: 'u-moderator', email: 'moderator@demo.invalid', name: 'Demo moderator', role: 'moderator' },
      { id: 'u-viewer', email: 'viewer@demo.invalid', name: 'Demo viewer', role: 'viewer' },
    ],
    settings: {
      convenerPublished: true,
      convenerBio: [
        'Olusola Esan is the Convener of the No Woman Is Ugly Movement, an initiative dedicated to affirming the dignity, worth, and individuality of every woman and girl.',
        'Through community storytelling, school outreach, and the “Compliment, Don’t Compare” campaign, the movement challenges appearance-based stigma and encourages a culture where women and young girls are valued for who they are.',
        'Full biography details will be updated here shortly.',
      ].join('\n\n'),
      convenerMessage: 'Every woman is beautiful—not because she fits a single mould, but because of her dignity, her voice, and her presence in the world. Compliment, don’t compare.',
      musicPublished: false,
      donationsLive: false,
    },
    session: null,
  };
}
