import heroImg from '../assets/photos/hero.webp';
import whyImg from '../assets/photos/why.webp';
import facesAImg from '../assets/photos/faces-a.webp';
import facesBImg from '../assets/photos/faces-b.webp';
import facesCImg from '../assets/photos/faces-c.webp';
import facesDImg from '../assets/photos/faces-d.webp';
import classroomImg from '../assets/photos/classroom.webp';
import stereotypeImg from '../assets/photos/stereotype.webp';
import supportImg from '../assets/photos/support.webp';
import involvedImg from '../assets/photos/involved.webp';
import convenerImg from '../assets/photos/convener.webp';
import hfJoy from '../assets/photos/hf-joy.webp';
import hfWisdom from '../assets/photos/hf-wisdom.webp';
import hfDreams from '../assets/photos/hf-dreams.webp';
import hfConfidence from '../assets/photos/hf-confidence.webp';
import hfLaughter from '../assets/photos/hf-laughter.webp';
import hfLeadership from '../assets/photos/hf-leadership.webp';

/**
 * Photography manifest.
 *
 * Every image on the site is a named slot with its art direction, crop and alt text.
 * No photographs are bundled yet: each slot renders as a captioned frame until an
 * approved, licensed image is supplied. To add one, export WebP at the listed width,
 * put it in /public/photos/, and set `src` (and `credit`) below.
 *
 * Rules (from the brief): natural light, realistic skin texture, no beauty filters,
 * no before-and-after, no victim-only framing, no text inside images. Generated images
 * may be used only as concept imagery and must never be presented as real members,
 * beneficiaries or story authors: set `concept: true` and the caption says so.
 */
export type PhotoSlot = {
  id: string;
  alt: string;
  brief: string;
  ratio: string; // CSS aspect-ratio
  mobileRatio?: string;
  focal?: string; // CSS object-position, keeps faces in frame when cropped
  width: number; // export width in px
  src?: string;
  credit?: string; // e.g. 'Photo: Tosin Olowoleni / Pexels'
  illustrative?: boolean; // stock models shown where they could be mistaken for contributors
  concept?: boolean;
};

const slot = (s: PhotoSlot) => s;

export const media = {
  hero: slot({
    id: 'hero',
    alt: 'Three women in colourful dresses and head wraps laughing together.',
    brief: 'Women of different ages laughing together. Keep the top of the frame light: the headline sits over it.',
    ratio: '16 / 10', mobileRatio: '4 / 3', focal: '50% 20%', width: 1345,
    src: heroImg, credit: 'Photo: Khulani Faniso / Pexels',
  }),
  why: slot({
    id: 'why',
    alt: 'A smiling girl in a maroon school uniform and beret looking straight at the camera.',
    brief: 'Documentary portrait of a girl of about twelve, school uniform, direct gaze. Dignified, never sad.',
    ratio: '3 / 4', focal: '50% 42%', width: 816,
    src: whyImg, credit: 'Photo: Sam The ShutterSmith / Pexels',
  }),
  facesA: slot({ id: 'faces-a', alt: 'An elderly woman in a patterned dress and head scarf sitting among her bowls of spices at a market.', brief: 'Market trader in her later years.', ratio: '4 / 5', focal: '58% 40%', width: 571, src: facesAImg, credit: 'Photo: Edris Ibraheem / Pexels', illustrative: true }),
  facesB: slot({ id: 'faces-b', alt: 'A young woman in a hijab and graduation stole reading in a university library.', brief: 'Student in a library.', ratio: '1 / 1', focal: '50% 38%', width: 896, src: facesBImg, credit: 'Photo: Jagaba Denis / Pexels', illustrative: true }),
  facesC: slot({ id: 'faces-c', alt: 'A woman using a wheelchair, holding a tablet, smiling in an office corridor.', brief: 'Woman using a wheelchair at work.', ratio: '3 / 4', focal: '59% 45%', width: 1345, src: facesCImg, credit: 'Photo: Marcus Aurelius / Pexels', illustrative: true }),
  facesD: slot({ id: 'faces-d', alt: 'Three young women laughing together outdoors, one in a pink hat, one in an orange dress.', brief: 'Friends in a candid moment.', ratio: '4 / 3', focal: '50% 40%', width: 1345, src: facesDImg, credit: 'Photo via Pexels', illustrative: true }),
  classroom: slot({
    id: 'classroom',
    alt: 'A schoolgirl at the front of a busy classroom looking up thoughtfully, pencil in hand, classmates behind her.',
    brief: 'Classroom, pupils aged 10 to 13, natural daylight.',
    ratio: '3 / 2', mobileRatio: '4 / 3', focal: '55% 50%', width: 1345,
    src: classroomImg, credit: 'Photo: Kwaku Griffin / Pexels',
  }),
  stereotype: slot({
    id: 'stereotype',
    alt: 'A woman engineer in a white hard hat measuring out a site with a tape, site plans at her feet.',
    brief: 'Woman engineer at work on a site.',
    ratio: '4 / 5', focal: '50% 35%', width: 896,
    src: stereotypeImg, credit: 'Photo: Tubarones Photography / Pexels',
  }),
  convener: slot({ id: 'convener', alt: 'Portrait of Olusola Esan, Convener of the No Woman Is Ugly Movement.', brief: 'Approved professional portrait of the Convener, supplied by him.', ratio: '4 / 5', focal: '50% 30%', width: 1000, src: convenerImg }),
  support: slot({ id: 'support', alt: 'A grandmother in a purple gele smiling with her laughing baby granddaughter on her lap, both in matching purple.', brief: 'Two generations of women together.', ratio: '4 / 5', focal: '50% 58%', width: 896, src: supportImg, credit: 'Photo: Solbasstrend / Pexels' }),
  involved: slot({ id: 'involved', alt: 'Women in a meeting room listening as a colleague presents from a tablet.', brief: 'Women working together.', ratio: '4 / 3', focal: '45% 50%', width: 1345, src: involvedImg, credit: 'Photo: PICHA Stock / Pexels' }),
} satisfies Record<string, PhotoSlot>;

export type MediaKey = keyof typeof media;

/**
 * The opening portraits. Each is paired with a quality the movement celebrates,
 * never with a comment on looks. Illustrative stock photographs, not members.
 */
export const heroFaces = [
  { src: hfJoy, word: 'Her joy.', alt: 'A young woman in a red dress laughing with her face turned to the sun among banana trees.', credit: 'Hashtag Melvin' },
  { src: hfWisdom, word: 'Her wisdom.', alt: 'An older woman in a turquoise head wrap and glasses with a gentle, knowing smile.', credit: 'Ab Pixels' },
  { src: hfDreams, word: 'Her dreams.', alt: 'A smiling girl wearing bright beaded necklaces, looking straight at the camera.', credit: 'Fatima Yusuf' },
  { src: hfConfidence, word: 'Her confidence.', alt: 'A young woman in a patterned head wrap and matching dress smiling with her hand at her ear.', credit: 'mk_photoz' },
  { src: hfLaughter, word: 'Her laughter.', alt: 'A woman with long red braids and sunglasses on her head laughing with her eyes closed.', credit: 'Gabriel Ssenyondo' },
  { src: hfLeadership, word: 'Her leadership.', alt: 'A woman in a green blazer and glasses sitting in her wheelchair at work, holding a tablet.', credit: 'Marcus Aurelius' },
];
