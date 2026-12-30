export const site = {
  name: 'No Woman Is Ugly Movement',
  slogan: 'All Women Are Beautiful.',
  tagline: 'Every Woman. Every Girl. Every Story. Every Worth.',
  campaign: "Compliment, Don't Compare.",
  domain: 'www.nowomanisugly.org',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://www.nowomanisugly.org',
  email: 'info@nowomanisugly.org',
  convener: { name: 'Olusola Esan', role: 'Convener, No Woman Is Ugly Movement' },
  // Handles supplied in the brief. Destination URLs must be checked before launch (docs/CONTENT_APPROVAL.md).
  social: [
    { label: 'Instagram', handle: '@nowomanisugly2026', href: 'https://www.instagram.com/nowomanisugly2026/' },
    { label: 'TikTok', handle: '@nowomanisuglymovement', href: 'https://www.tiktok.com/@nowomanisuglymovement' },
    { label: 'Facebook', handle: '@nowomanisuglymovement', href: 'https://www.facebook.com/nowomanisuglymovement' },
  ],
};

export type NavItem = { label: string; to: string };

export type NavLinkItem = NavItem & { note?: string };
export type NavGroup = { label: string; items: NavLinkItem[] };

/** The header: four groups, each opening a short panel. */
export const navGroups: NavGroup[] = [
  { label: 'About', items: [
    { label: 'Our Movement', to: '/our-movement', note: 'Who we are and why we exist' },
    { label: 'Vision & Mission', to: '/our-movement/vision-and-mission', note: 'What we are working towards' },
    { label: 'Meet the Convener', to: '/our-movement/convener', note: 'Olusola Esan' },
    { label: 'Contact Us', to: '/contact', note: 'Write to the team' },
  ] },
  { label: 'Our Work', items: [
    { label: 'Campaigns', to: '/campaigns', note: 'Compliment, Don’t Compare and more' },
    { label: 'Beautiful Faces', to: '/beautiful-faces', note: 'Real stories from real women' },
    { label: 'Education', to: '/education', note: 'Schools, teachers and parents' },
    { label: 'The Hidden Impact', to: '/education/hidden-impact', note: 'Research on body shaming and its effects' },
    { label: 'Fit & Wellness', to: '/fit-and-wellness', note: 'Move, celebrate and connect' },
    { label: 'Resources', to: '/resources', note: 'Guides and lesson plans' },
  ] },
  { label: 'Media', items: [
    { label: 'News', to: '/news', note: 'Articles and updates' },
    { label: 'Events', to: '/events', note: 'Sessions, talks and gatherings' },
    { label: 'Music', to: '/music', note: 'The sound of the movement' },
  ] },
  { label: 'Get Involved', items: [
    { label: 'Stand With Us', to: '/stand-with-us', note: 'Add your name to the public pledge' },
    { label: 'Faces of the Movement', to: '/faces-of-the-movement', note: 'Lend your face and your voice' },
    { label: 'Young Voices', to: '/young-voices', note: 'For young people aged 13 to 17' },
    { label: 'Rise, Recover & Thrive', to: '/get-involved/rise-recover-thrive', note: 'Support for women and girls affected' },
    { label: 'Ways to Get Involved', to: '/get-involved', note: 'Find your place in the movement' },
    { label: 'Volunteer', to: '/get-involved/volunteer', note: 'Give your time and skills' },
    { label: 'Become an Ambassador', to: '/get-involved/ambassador', note: 'Carry the message where you are' },
    { label: 'Partner With Us', to: '/get-involved/partner', note: 'Organisations, schools and brands' },
    { label: 'Share Your Story', to: '/share-your-story', note: 'Tell us what changed for you' },
    { label: 'Support Us', to: '/support-us', note: 'Fund the work' },
  ] },
];

export const footerNav: NavItem[] = [
  { label: 'Our Movement', to: '/our-movement' },
  { label: 'Campaigns', to: '/campaigns' },
  { label: 'Beautiful Faces', to: '/beautiful-faces' },
  { label: 'Education', to: '/education' },
  { label: 'Fit & Wellness', to: '/fit-and-wellness' },
  { label: 'Faces of the Movement', to: '/faces-of-the-movement' },
  { label: 'Get Involved', to: '/get-involved' },
  { label: 'Music', to: '/music' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
  { label: 'Support Us', to: '/support-us' },
  { label: 'Contact', to: '/contact' },
];

export const legalNav: NavItem[] = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Use', to: '/terms' },
  { label: 'Safeguarding', to: '/safeguarding' },
  { label: 'Accessibility Statement', to: '/accessibility' },
  { label: 'Story Submission Guidelines', to: '/share-your-story/guidelines' },
];

export const storyThemes = [
  'Confidence',
  'Identity',
  'Overcoming bullying',
  'Disability and inclusion',
  'Culture',
  'Achievement',
  'Ageing',
  'Body image',
  'Resilience',
] as const;
export type StoryTheme = (typeof storyThemes)[number];

/** Instead-of / try-saying pairs for the Compliment, Don't Compare experience. Written for the movement. */
export const compliments: { instead: string; try: string; why: string }[] = [
  {
    instead: 'She is prettier than her sister.',
    try: 'I love the confidence she brings into the room.',
    why: 'Sisters hear these comparisons for years. Praise one woman without ranking her against another.',
  },
  {
    instead: 'You would be so beautiful if you lost some weight.',
    try: 'You explain things so clearly. I always learn something from you.',
    why: 'A compliment with a condition attached is a criticism. Notice what she brings, not what you would change.',
  },
  {
    instead: 'Why can’t you be more like your cousin?',
    try: 'I’m proud of the way you handled today.',
    why: 'Children remember who they were measured against. Speak to the child in front of you.',
  },
  {
    instead: 'She has really let herself go since the children.',
    try: 'She carries so much, and she still makes time for everyone.',
    why: 'Bodies change with life. Talk about the life, and the woman living it.',
  },
  {
    instead: 'She’s pretty for a dark-skinned girl.',
    try: 'Her laugh makes everyone at the table join in.',
    why: '“Pretty for” is a comparison in disguise. It tells a girl that part of her is the problem.',
  },
  {
    instead: 'Aren’t you a bit old to be wearing that?',
    try: 'That colour is wonderful on you.',
    why: 'There is no age at which a woman stops deserving to enjoy how she looks.',
  },
];

export const pledgeText =
  'I stand against appearance-based insults and the use of the word ugly to demean women and girls. I support a world where every woman and girl is valued, respected and treated with dignity, regardless of her physical appearance.';

/** Ready-made message supporters can forward after making the declaration. */
export const pledgeShareMessage = `I HAVE TAKEN A STAND!

I stand with the NO WOMAN IS UGLY MOVEMENT.

I believe no woman or girl should be insulted, humiliated or degraded because of her physical appearance.

Beauty should never become a weapon for judging another human being.

I invite you to join this global declaration. Scan the QR code or visit:
https://www.nowomanisugly.org/stand-with-us

Make your voice count.

STOP CALLING WOMEN UGLY. START SHOWING RESPECT.

#NoWomanIsUgly #IStandWithNWIU #ComplimentDontCompare #RespectWomen`;
