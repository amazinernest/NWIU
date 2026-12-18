# Accessibility and quality assurance report

Checked on 16 December 2026 against the Unvibe finish checklist and WCAG 2.2 AA. Everything below was measured on this build; nothing here is estimated.

## What was measured

**Lighthouse 12** (production build served locally, demo data, no photographs yet):

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | Mobile | 94 | 100 | 100 | 100 | 2.2 s | 0.003 |
| Home | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.002 |
| Share Your Story | Mobile | 96 | 100 | 100 | 100 | 2.2 s | 0.002 |
| Share Your Story | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.002 |
| Support Us | Mobile | 96 | 100 (after fixes) | 100 | 100 | 2.2 s | 0.002 |
| Support Us | Desktop | 100 | 100 (after fixes) | 100 | 100 | 0.5 s | 0.002 |

Scores will move once real photographs are added and the site runs on Vercel and Supabase. Re-run Lighthouse on the live URL; keep hero images under about 200 KB in WebP.

**Automated sweep** of all 30 routes at 320, 390, 768, 1024, 1440 and 1920px: no horizontal overflow, exactly one H1 per page, every image with dimensions and alt text, every form field labelled, no empty links, no script errors. Interactive targets are at least 44 × 44px, apart from visually hidden radio and checkbox inputs whose visible labels are the 44px targets.

**Keyboard and motion** (scripted in Chromium): skip link is the first stop; the mobile menu opens on Enter, moves focus to Close, traps focus, closes on Escape and returns focus to Menu; the More menu opens, tabs into its links and closes on Escape back to its button; the campaign examples move with the arrow keys; with reduced motion on, the signature stroke appears already drawn and transitions are 0s.

**200% zoom** (720 CSS px at 2× density): no overflow on Home, Share Your Story, Support Us or the dashboard.

**End-to-end flow** (demo data): empty story submit shows seven field errors and focuses the summary; a valid story is accepted and stays private; a pledge is recorded and the count shows 1; an invalid email is caught on blur; a volunteer registration succeeds; a moderator publishes the story; the moderator cannot see enquiries, subscribers or donations; the story appears on Beautiful Faces and opens on its own page.

## Contrast ratios (calculated, WCAG 2.x formula)

| Pair | Foreground | Background | Ratio | Needs |
| --- | --- | --- | --- | --- |
| Body text | Ink #201B21 | Porcelain #FCFCFD | 16.52:1 | 4.5 |
| Body text on bands | Ink #201B21 | Lavender #F5F2F7 | 15.26:1 | 4.5 |
| Secondary text | Slate #59515B | Porcelain #FCFCFD | 7.44:1 | 4.5 |
| Secondary text on bands | Slate #59515B | Lavender #F5F2F7 | 6.88:1 | 4.5 |
| Secondary text on photo slots | Slate #59515B | Slot #E7E0EA | 5.90:1 | 4.5 |
| Headings, links | Plum #45143F | Porcelain #FCFCFD | 14.37:1 | 3 (large) / 4.5 |
| Headings, links on bands | Plum #45143F | Lavender #F5F2F7 | 13.28:1 | 4.5 |
| Primary button text | White #FFFFFF | Rose #B5165B | 6.50:1 | 4.5 |
| Primary button, hover | White #FFFFFF | Rose pressed #9A1250 | 8.15:1 | 4.5 |
| Text on dark bands | White #FFFFFF | Plum #45143F | 14.74:1 | 4.5 |
| Secondary text on dark bands | Lavender text #E9DDE8 | Plum #45143F | 11.21:1 | 4.5 |
| Text on deep plum (photo slots, success) | Lavender text #E9DDE8 | Deep plum #33102F | 12.72:1 | 4.5 |
| Light button text | Plum #45143F | White #FFFFFF | 14.74:1 | 4.5 |
| Error text | Danger #A3123A | Porcelain #FCFCFD | 7.57:1 | 4.5 |
| Error text on dark | Pink #FFD1DE | Plum #45143F | 10.83:1 | 4.5 |
| Error notice | Wine #6E0B27 | Blush #FBE9EE | 10.34:1 | 4.5 |
| Success notice, live badge | Green #123D28 | Mint #E7F2EC | 10.62:1 | 4.5 |
| Admin success message | Success #1F6B45 | Porcelain #FCFCFD | 6.31:1 | 4.5 |
| In-development tag | Plum #45143F | Lavender #F5F2F7 | 13.28:1 | 4.5 |
| Signature stroke on light (graphic) | Rose #B5165B | Porcelain #FCFCFD | 6.34:1 | 3 |
| Signature stroke on plum (graphic) | Rose on dark #F47AA8 | Plum #45143F | 5.75:1 | 3 |
| Focus ring on light | Rose #B5165B | Porcelain #FCFCFD | 6.34:1 | 3 |
| Focus ring on dark | White #FFFFFF | Plum #45143F | 14.74:1 | 3 |
| Field and checkbox borders | Slate #59515B | White #FFFFFF | 7.63:1 | 3 |
| Checkbox border on dark | White #FFFFFF | Plum #45143F | 14.74:1 | 3 |
| Outline buttons, amount chips | Plum #45143F | Porcelain #FCFCFD | 14.37:1 | 3 |
| Not used: rose on plum | Rose #B5165B | Plum #45143F | 2.27:1 | fails, avoided |

Rose buttons on the plum hero rely on their white label (6.50:1) to be identified; the rose against plum edge is 2.27:1 and is never the only cue.

## Problems found and fixed during the audit

| Where | Rule | Fix |
| --- | --- | --- |
| Hero, "Share Your Story" link | Contrast | Was plum on plum (invisible); now white on plum, 14.74:1 |
| Hero heading at 1024 to 1440px | Typography | "No Woman" wrapped onto two lines; heading now sized to the panel and the two lines kept intact |
| Header at 320px | Overflow | Logo scales down and the Menu label is visually hidden below 360px (name kept for screen readers) |
| Footer at 768px | Overflow | Social links ran 49px off screen; footer now uses two columns until 1100px and handles wrap |
| Footer and Our Movement links | Touch targets | Raised to 44px |
| Beautiful Faces empty state | Layout | Photo frames overlapped a caption; offsets corrected |
| Pledge fields | Alignment | Uneven hints misaligned the inputs; one shared note instead |
| Education page | Unvibe rule 1 | Repeated "In development" tags on every line reduced to one per audience |
| Photo slots | ARIA | `role="img"` moved from `figure` to a `div` |
| Logo link | Label in name | Accessible name now contains the visible words |
| 404 page | Signature device | Removed the stroke from "missing" so it stays exclusive to "ugly" |
| Newsletter link from Music and Support | Routing | Pointed at a real /newsletter page instead of a hash link |

## Unvibe checklist

- One visual anchor per screen: the hero headline, then one large statement per section.
- No gradients, glass, glows, blobs, emoji, eyebrow labels, middot pills, thick side borders, decorative numbers or stray lines (lines remain only in ledgers, lists and forms). The pattern scan finds none in the code.
- Fonts: Bodoni Moda and Source Sans 3, neither on the banned list (reasons in DESIGN_SYSTEM.md).
- Rose is limited to primary buttons, the signature stroke and the focus ring.
- Every button and link has hover, pressed and visible focus states and a pointer cursor; forms have visible labels, the right keyboards, inline errors, a busy state and a success message; drafts survive a reload.
- No layout shift (CLS ≤ 0.003); no sideways scroll at 320px or 390px; readable at 200%.
- The 404 page, empty states and footer were designed with the same care as the hero.

## Not yet tested, and why

- **Photography:** ten free-licence stock photos are in place, and their crops were checked at 390px and 1440px. They are placeholders for the movement's own photography (see CONTENT_APPROVAL.md). Lighthouse scores above were measured before the photos were added; re-run them.
- **Supabase (18 December 2026):** schema, rules and functions deployed to the NWIU project. Row-level security checked by SQL for anonymous visitors, moderator, editor and owner (private tables closed to the public, moderators publish but cannot see enquiries or change settings, editors cannot publish stories or switch on donations, the last owner cannot be demoted). The forms have not yet been sent from a browser to the live function: do this on the deployed site (GO-LIVE.md, step 4).
- **Screen readers:** no NVDA, JAWS, VoiceOver or TalkBack session has been run. Structure and labels pass automated checks only.
- **Real devices and browsers:** checked in Chromium only. Check Safari on iPhone and Chrome on a low-end Android phone.
- **Email delivery, Turnstile and payments:** not configured (INTEGRATIONS.md).
- **One continuous animation remains:** the short loading bar while content loads. It stops when content arrives and is static with reduced motion.
