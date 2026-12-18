export const site = {
  name: 'No Woman Is Ugly Movement',
  slogan: 'All Women Are Beautiful.',
  tagline: 'Every Woman. Every Girl. Every Story. Every Worth.',
  campaign: "Compliment, Don't Compare.",
  domain: 'www.nowomanisugly.org',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://www.nowomanisugly.org',
  email: 'nowomanisugly@gmail.com',
  convener: { name: 'Olusola Esan', role: 'Convener, No Woman Is Ugly Movement' },
  // Handles supplied in the brief. Destination URLs must be checked before launch (docs/CONTENT_APPROVAL.md).
  social: [
    { label: 'Instagram', handle: '@nowomanisugly2026', href: 'https://www.instagram.com/nowomanisugly2026/' },
    { label: 'TikTok', handle: '@nowomanisuglymovement', href: 'https://www.tiktok.com/@nowomanisuglymovement' },
    { label: 'Facebook', handle: '@nowomanisuglymovement', href: 'https://www.facebook.com/nowomanisuglymovement' },
  ],
};

export type NavItem = { label: string; to: string };

export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Our Movement', to: '/our-movement' },
  { label: 'Campaigns', to: '/campaigns' },
  { label: 'Beautiful Faces', to: '/beautiful-faces' },
  { label: 'Education', to: '/education' },
  { label: 'Fit & Wellness', to: '/fit-and-wellness' },
  { label: 'Get Involved', to: '/get-involved' },
];

export const secondaryNav: NavItem[] = [
  { label: 'Music', to: '/music' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' },
  { label: 'Support Us', to: '/support-us' },
];

export const footerNav: NavItem[] = [
  { label: 'Our Movement', to: '/our-movement' },
  { label: 'Campaigns', to: '/campaigns' },
  { label: 'Beautiful Faces', to: '/beautiful-faces' },
  { label: 'Education', to: '/education' },
  { label: 'Fit & Wellness', to: '/fit-and-wellness' },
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
  'I pledge to speak about women and girls with respect, challenge appearance-based stereotypes and celebrate individuality without comparison.';
