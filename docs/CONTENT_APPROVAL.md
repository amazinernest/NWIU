# Content requiring approval

The site was built without inventing people, statistics, partners, awards, testimonials, stories or releases. These items need a decision or real material from the movement before launch.

## Photography

Ten of the eleven photo slots now hold free-licence stock photographs from Pexels, chosen to fit each slot's brief. Pexels allows free commercial use without permission; credit is not required but the site credits each photographer. They are stand-ins until the movement has its own photographs. The Convener's portrait is still empty and must be her approved photo.

| Slot | Pexels photo | Photographer |
| --- | --- | --- |
| hero | 37880166, three women laughing together | Khulani Faniso |
| why | 31118299, girl in school uniform, Nigeria | Sam The ShutterSmith |
| faces-a | 31923982, elderly spice seller at a market | Edris Ibraheem |
| hero portraits | 6143716, 38492739, 16047703, 33762212, 21674913, 4064338 (six women shown with a quality each: joy, wisdom, dreams, confidence, laughter, leadership) | Hashtag Melvin, Ab Pixels, Fatima Yusuf, mk_photoz, Gabriel Ssenyondo, Marcus Aurelius |
| faces-b | 35531445, graduate studying in a library, Zaria | Jagaba Denis |
| faces-c | 4064338, woman using a wheelchair at work | Marcus Aurelius |
| faces-d | 11598903, three friends laughing outdoors | Not confirmed: check the photo page and update the credit in media.ts |
| classroom | 14554004, girl in a classroom | Kwaku Griffin |
| stereotype | 11174202, civil engineer measuring a site | Tubarones Photography |
| support | 15889897, grandmother and granddaughter in purple | Solbasstrend |
| involved | 3869649, women in a meeting | PICHA Stock |

Points to decide or fix:

- **Resolution.** The files in `src/assets/photos/` were captured through a browser at about 1345px on the long edge. For launch, download the originals from each Pexels page (pexels.com/photo/ID), export WebP at about 2000px and replace the files with the same names.
- **Illustrative labels.** Photos in Beautiful Faces are marked as illustrative so nobody mistakes the models for contributors. Keep that until real, consented portraits replace them.
- **Model releases.** Stock licences do not guarantee that the people pictured agreed to advocacy use. Avoid using these photos in campaign advertising, and replace them with commissioned photography as soon as possible.
- **Representation still missing:** a woman with a visible skin difference such as vitiligo or albinism. No suitable free documentary photo was found.

To add or change a photo: put the WebP in `src/assets/photos/`, import it at the top of `src/content/media.ts`, and set `src`, `credit` and `focal` for the slot.

## Words and facts

- **Convener**: biography, personal message and portrait, approved in writing by Olusola Esan. The homepage section stays hidden until then.
- **Vision, mission and values** (`src/pages/Home.tsx`, `values`): drafted from the brief; please confirm the wording.
- **Compliment, Don't Compare examples** (`src/content/site.ts`): six pairs written for the campaign; please review.
- **Education offers** (`src/pages/Education.tsx`): describes planned work, every item marked in development.
- **Draft article** "The language we use around young girls": a draft in the dashboard; needs a byline and sources before publishing.
- **Response times** promised on forms (two weeks for stories, ten working days for enquiries, 30 days for removals): confirm the team can meet them.

## Legal and safeguarding

- Privacy Policy, Terms of Use, Safeguarding and Accessibility Statement are marked "Draft for review" on the site. Have them checked by someone qualified in the law that applies to the movement (UK GDPR and/or Nigeria's NDPA, depending on where it is constituted), then remove the draft notice in `src/pages/Legal.tsx`.
- Name a designated safeguarding lead on the Safeguarding page.
- Confirm the organisation's legal status. The site makes no charity or tax-relief claims.
- Decide on the process and consent forms for under-18 contributors before opening it.

## Links

- Social profiles: Instagram `@nowomanisugly2026`, TikTok `@nowomanisuglymovement`, Facebook `@nowomanisuglymovement`. The URLs in `src/content/site.ts` follow each platform's standard pattern but have not been opened to confirm they exist. Check each one.
- Email `nowomanisugly@gmail.com`. Consider an address on the domain once it is live.
