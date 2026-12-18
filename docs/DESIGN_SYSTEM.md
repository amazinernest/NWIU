# Design system

**Quality line:** reads like a confident women's magazine cover story, and lets any woman, on any phone, find her place in the movement within a minute.

## Style direction

Playful and warm, inspired by the energy of maggie-app.com but in the movement's own plum and rose: chunky all-caps headlines, a handwritten accent line, pill buttons with a solid offset shadow, large rounded colour blocks inset from the page edges, and photographs in thick plum outlines set at a slight tilt. The hero sets small portraits inside the headline itself, then fans six women out beneath it, each captioned with a quality ("Her joy.", "Her wisdom.").

## Typefaces

- **Bowlby One** (headlines, buttons, navigation labels). Heavy, rounded and friendly; always set in capitals.
- **Caveat** (handwritten accents only: "Every woman is beautiful.", the try-saying lines, captions under the hero portraits). Use for a few words at a time, never for paragraphs.
- **Source Sans 3** (body, forms). Highly legible on low-end phones, with wide Latin coverage for Yoruba, Igbo and Hausa names.

All three are self-hosted from `@fontsource` packages.

## Colour blocks

| Token | Value | Used for | Plum text contrast |
| --- | --- | --- | --- |
| `--lilac` | #F3DCF6 | Hero, newsletter, general bands | 11.49:1 |
| `--blush` | #FFDDE9 | Beautiful Faces | 11.77:1 |
| `--periwinkle` | #E3DEFB | Stop the Stereotype, page headers | 11.30:1 |

Rose on these blocks is 4.99:1 or more, so rose handwriting passes as large text.

## Colour by job

| Token | Value | Use |
| --- | --- | --- |
| `--plum` | #45143F | Headings, dark bands, footer, selected states |
| `--rose` (`--accent`) | #B5165B | The main action button, the signature stroke, focus ring |
| `--rose-on-dark` | #F47AA8 | The signature stroke on plum (rose itself is only 2.27:1 there) |
| `--porcelain` (`--bg`) | #FCFCFD | Page background |
| `--lavender` (`--surface`) | #F5F2F7 | Alternate bands, hover fills |
| `--ink` (`--text`) | #201B21 | Body text |
| `--slate` (`--text-muted`, `--field-border`) | #59515B | Secondary text, form borders |
| `--lavender-text` | #E9DDE8 | Secondary text on plum |

Contrast ratios are in QA_REPORT.md. Rose appears only on primary buttons, the stroke and the focus ring.

## Space, shape, motion

- Spacing: 4, 8, 16, 24, 32, 48, 64, 96, 128, 144px (`--s-1` to `--s-10`). Section padding 56px mobile to 144px desktop; gutters 20px to 96px.
- Grid: 4 columns mobile, 8 tablet, 12 desktop; content max 1280px.
- Radius: 4px for controls, 8px for panels, full for filter chips and switches.
- Motion: 160 to 340ms, eased, movement no more than 8px, opacity and transform only. All of it is removed under `prefers-reduced-motion`.

## Signature: Beyond the Label

`<Strike>Ugly</Strike>` draws one hand-made rose stroke through the word, once, when it scrolls into view. The word stays real text and fully legible; the stroke is hidden from screen readers. Use it only on the word "ugly", only in campaign statements (currently the hero, the education heading and the Vision page), never in the logo or the organisation's name in running text. For print, merchandise and social media, use the same path (in `Strike.tsx` and `public/social-share.png`): rose #B5165B on light grounds, #F47AA8 on plum.

## Components

| Component | File | Notes |
| --- | --- | --- |
| Header, Logo, More menu, mobile menu | `components/Header.tsx` | Sticky; 84/68px; dialog menu with focus trap, Escape and a labelled close button |
| Footer, Cookie preferences | `components/Footer.tsx` | Native `<dialog>`; no tracking cookies by default |
| Strike | `components/Strike.tsx` | The signature device |
| Photo | `components/Photo.tsx` | Art-directed slot with fixed aspect ratio and focal point |
| PageHeader, SectionHead, ShareLinks, Loading, LoadError | `components/Bits.tsx` | Shared page furniture |
| TextField, TextArea, SelectField, Checkbox, Honeypot, SubmitButton, ErrorSummary | `components/Form.tsx` | Labels above fields, errors beside them, busy state |
| SmartForm | `components/SmartForm.tsx` | Config-driven forms for every registration and enquiry |
| PledgeForm, ComplimentSwitch | `components/PledgeForm.tsx`, `components/Compliment.tsx` | Campaign interactions |
| StoryCard, StoryMosaic, FirstFaces | `components/Stories.tsx` | Beautiful Faces collection and empty state |
| Newsletter | `components/Newsletter.tsx` | Double opt-in sign-up |
| Turnstile | `components/Turnstile.tsx` | Spam check, inactive until a key is set |

## Removed on purpose

No gradients, glass, glows, blobs, emoji icons, eyebrow labels, middot pills, thick side borders, decorative numbers, auto-playing media, animated counters, logo walls, testimonials or fabricated figures.
