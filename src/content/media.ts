import whyImg from '../assets/photos/why.webp';
import heroWomenImg from '../assets/photos/hero-women.webp';
import facesAImg from '../assets/photos/faces-a.webp';
import facesBImg from '../assets/photos/faces-b.webp';
import facesCImg from '../assets/photos/faces-c.webp';
import classroomImg from '../assets/photos/classroom.webp';
import stereotypeImg from '../assets/photos/stereotype.webp';
import supportImg from '../assets/photos/support.webp';
import supportUsImg from '../assets/photos/support-us.webp';
import convenerImg from '../assets/photos/convener.webp';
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

/** A Pexels photograph served from the Pexels image CDN (free licence; credit given). */
export const pexels = (id: number, w = 1400) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const media = {
  hero: slot({
    id: 'hero',
    alt: 'Ten smiling women of many backgrounds standing close together: African, European, East Asian, South Asian and Middle Eastern, of different ages, one in a hijab and one in a colourful head wrap.',
    brief: 'Women of different races, faiths and ages together, from the movement\'s flier.',
    ratio: '2 / 1', mobileRatio: '2 / 1', focal: '50% 30%', width: 1600,
    src: heroWomenImg, concept: true,
  }),
  fitness: slot({
    id: 'fitness',
    alt: 'Five women of different ages and backgrounds in workout clothes, laughing and posing in a dance studio.',
    brief: 'Women of different body types and backgrounds after a group fitness class.',
    ratio: '3 / 2', mobileRatio: '4 / 3', focal: '50% 35%', width: 1400,
    src: pexels(8957649), credit: 'Photo: Kampus Production / Pexels',
  }),
  fitnessSenior: slot({
    id: 'fitness-senior',
    alt: 'An older woman in glasses smiling at a fitness class, other women with yoga mats behind her.',
    brief: 'Older women at a gentle fitness class.',
    ratio: '4 / 5', focal: '30% 30%', width: 1000,
    src: pexels(5992894, 1000), credit: 'Photo: Kampus Production / Pexels',
  }),
  together: slot({
    id: 'together',
    alt: 'Four young women of different ethnicities hugging and laughing together.',
    brief: 'Friends of different backgrounds.',
    ratio: '4 / 3', focal: '50% 40%', width: 1200,
    src: pexels(6870487, 1200), credit: 'Photo: Gustavo Fring / Pexels',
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
  facesD: slot({ id: 'faces-d', alt: 'Three women of different backgrounds laughing together with their arms around each other.', brief: 'Friends in a candid moment.', ratio: '4 / 3', focal: '50% 35%', width: 1200, src: pexels(5254676, 1200), credit: 'Photo: Antonius Ferret / Pexels', illustrative: true }),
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
  supportUs: slot({ id: 'supportUs', alt: 'Five smiling women and girls of different backgrounds in blue and yellow T-shirts holding a yellow heart that says Support Us. Banner text: Together, we can make a difference.', brief: 'Support Us campaign image.', ratio: '3 / 2', focal: '50% 50%', width: 1200, src: supportUsImg, credit: '' }),
  involved: slot({ id: 'involved', alt: 'Five women of different backgrounds standing together in an office, one holding a red folder.', brief: 'Women working together.', ratio: '4 / 3', focal: '50% 40%', width: 1200, src: pexels(8297452, 1200), credit: 'Photo: Mikhail Nilov / Pexels' }),
} satisfies Record<string, PhotoSlot>;

export type MediaKey = keyof typeof media;

/**
 * The opening portraits. Each is paired with a quality the movement celebrates,
 * never with a comment on looks. Illustrative stock photographs, not members.
 */
export const heroFaces = [
  { src: pexels(31860868, 700), word: 'Her joy.', alt: 'A young woman in a red hijab with a wide, warm smile.', credit: 'Ibrahim Gwaram Aliyu' },
  { src: pexels(8528483, 700), word: 'Her wisdom.', alt: 'An older woman with white hair and red lipstick in a red jumper, smiling gently.', credit: 'Kaboompics' },
  { src: pexels(5424980, 700), word: 'Her dreams.', alt: 'A young East Asian woman with her hair tied back, smiling at the camera.', credit: 'Seesouk Souvannaphongsay' },
  { src: pexels(8229215, 700), word: 'Her confidence.', alt: 'A South Asian woman with a bindi and henna on her hand, smiling broadly.', credit: 'Anna Tarazevich' },
  { src: pexels(39194356, 700), word: 'Her laughter.', alt: 'A woman with red hair and glasses laughing, her hand resting at her cheek.', credit: 'Gabi Santana' },
  { src: hfLeadership, word: 'Her leadership.', alt: 'A woman in a green blazer and glasses sitting in her wheelchair at work, holding a tablet.', credit: 'Marcus Aurelius' },
];
