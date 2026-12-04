// Content: the real cases (alphabetical) and the cards that fall on the table.
// Descriptions and pictures are still placeholders until the real material is in.

export type Skill = 'UI' | 'Front-end development' | 'Logo' | 'Icons' | 'Illustration' | 'Data visualization';
/** Every skill, in the order filters will list them. */
export const SKILLS: Skill[] = ['Front-end development', 'UI', 'Logo', 'Icons', 'Illustration', 'Data visualization'];

export interface Shot {
  seed: number;
  /** Columns out of 6 the picture spans, and where it starts (1-based). */
  span: number;
  start?: number;
  /** CSS aspect ratio, e.g. '16 / 10'. */
  ratio: string;
}

export interface Project {
  id: string;
  title: string;
  /** A short line above the title saying what it is, e.g. 'Service location optimization'. */
  kicker: string;
  /** Optional second line under the title, e.g. the products inside a platform. */
  subtitle?: string;
  description: string;
  tags: Skill[];
  cover: number; // seed of the cover picture
  shots: Shot[];
}

const CASES: [title: string, tags: Skill[], subtitle?: string][] = [
  ['Agendame', ['Logo']],
  ['Amplio', ['Illustration']],
  ['Avancargo', ['UI', 'Icons']],
  ['CDx', ['Illustration', 'Icons', 'UI', 'Front-end development', 'Logo', 'Data visualization']],
  ['Cepheid', ['UI', 'Icons', 'Front-end development', 'Data visualization']],
  ['Circus', ['Illustration']],
  ['Code games', ['UI', 'Illustration']],
  ['Commit', ['UI']],
  ['El Ojo de Iberoamérica platform', ['UI', 'Front-end development']],
  ['Equilibria', ['UI', 'Illustration']],
  ['Evaluation rubrics', ['UI', 'Data visualization', 'Front-end development']],
  ['Everywear', ['UI']],
  ['Microtask platform', ['Illustration', 'Icons'], 'Illustrations and badge system'],
  ['Fruits', ['Illustration']],
  ['Gates report', ['Data visualization']],
  ['Health vouchers', ['Logo']],
  ['Inmuniversia', ['UI']],
  ['InSTEDD platform', ['Data visualization', 'Logo', 'UI', 'Illustration', 'Front-end development'], 'Health check, AIDA, Surveda, Planwise and more'],
  ['IxDA slides', ['Illustration']],
  ['Knowledge maps', ['Logo']],
  ['Kuvista', ['Icons']],
  ['Manas.tech internal tools and lab', ['UI', 'Front-end development', 'Data visualization', 'Illustration'],
    'Index, Technology radar, Career garden, Competencies rubric, Compensation tool, Asignum, Proposal builder, Project genome, Handbook, Citta, Greetings, 15 minutes of my time, Lens'],
  ['Manas website', ['UI', 'Front-end development']],
  ['Nilda Baliño', ['Illustration']],
  ['POAP', ['UI', 'Illustration']],
  ['Pluton', ['UI', 'Icons']],
  ['Poirot', ['Logo', 'Data visualization', 'UI', 'Icons', 'Front-end development']],
  ['Preome', ['UI', 'Illustration']],
  ['Sikoba', ['UI', 'Logo', 'Illustration']],
  ['Thinkindot', ['UI']],
  ['Tugboat', ['UI', 'Logo']],
  ['Userman', ['Logo', 'Illustration']],
  ['Whimsical farming kit', ['Illustration', 'Icons', 'UI']],
  ['Winamp', ['Icons']],
];

/** Placeholder gallery layouts (6-column grid), cycled through the cases until real pictures arrive. */
const LAYOUTS: Omit<Shot, 'seed'>[][] = [
  [{ span: 6, ratio: '16 / 10' }, { span: 3, ratio: '3 / 4' }, { span: 3, ratio: '3 / 4' }, { span: 4, start: 3, ratio: '4 / 3' }],
  [{ span: 4, ratio: '4 / 3' }, { span: 2, ratio: '2 / 3' }, { span: 6, ratio: '21 / 9' }, { span: 3, start: 2, ratio: '1 / 1' }],
  [{ span: 3, ratio: '3 / 4' }, { span: 3, ratio: '3 / 4' }, { span: 5, ratio: '16 / 10' }, { span: 2, start: 5, ratio: '1 / 1' }],
  [{ span: 6, ratio: '16 / 9' }, { span: 2, ratio: '1 / 1' }, { span: 4, ratio: '4 / 3' }],
];

const PLACEHOLDER = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const KICKER_PLACEHOLDERS = ['Lorem ipsum dolor', 'Consectetur adipiscing elit', 'Sed do eiusmod tempor', 'Magna aliqua platform', 'Ut enim ad minim'];

/** Real kickers (the short line above the title), by case id. Cases not listed show a placeholder. */
const KICKERS: Record<string, string> = {
  // 'instedd-platform': 'Service location optimization',
};

/** Real descriptions, by case id (the slug of its title, e.g. 'instedd-platform'). Cases not listed show the placeholder. */
const DESCRIPTIONS: Record<string, string> = {
  // 'agendame': '…',
};
const slug = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROJECTS: Project[] = CASES.map(([title, tags, subtitle], i) => {
  const base = 100 * (i + 1);
  return {
    id: slug(title),
    kicker: KICKERS[slug(title)] ?? KICKER_PLACEHOLDERS[i % KICKER_PLACEHOLDERS.length],
    title,
    subtitle,
    description: DESCRIPTIONS[slug(title)] ?? PLACEHOLDER,
    tags,
    cover: base + 1,
    shots: LAYOUTS[i % LAYOUTS.length].map((l, k) => ({ ...l, seed: base + 1 + k })),
  };
});

export type Card =
  | { kind: 'photo'; seed: number; w: number; h: number; src?: string }
  | { kind: 'thumb'; seed: number; w: number; h: number; eyebrow: string; title: string; text: string }
  | { kind: 'text'; w: number; h: number; eyebrow?: string; title: string; text?: string; big?: boolean };

const LINES = [
  'Sed do eiusmod tempor incididunt.',
  'Ut labore et dolore magna aliqua.',
  'Quis nostrud exercitation ullamco.',
  'Duis aute irure dolor in reprehenderit.',
  'Excepteur sint occaecat cupidatat.',
];

/** Real pictures for the table (in /public/table), sized to their aspect ratio. */
const TABLE_PHOTOS: { src: string; w: number; h: number }[] = [
  { src: '/table/sand.jpg', w: 180, h: 240 },
  { src: '/table/essential.svg', w: 190, h: 190 },
  { src: '/table/vecindad.jpg', w: 200, h: 200 },
];

/**
 * The cards on the table: placeholders first, then the real pictures, so those fall last and land on top.
 * `count` is the total; the real pictures are always included.
 */
export function makeCards(count: number, rand: () => number): Card[] {
  const cards: Card[] = [{ kind: 'photo', seed: PROJECTS[0].cover, w: 260, h: 180 }];
  count -= TABLE_PHOTOS.length + 1; // + the fun-fact card
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
  const sizes: [number, number][] = [[170, 170], [200, 200], [240, 160], [260, 180], [160, 220], [180, 240], [150, 150]];
  for (let i = 1; i < count; i++) {
    const roll = rand();
    const [w, h] = pick(sizes);
    const seed = 500 + i;
    if (roll < 0.5) cards.push({ kind: 'photo', seed, w, h });
    else if (roll < 0.8) {
      const p = pick(PROJECTS);
      cards.push({ kind: 'thumb', seed: p.cover, w: Math.max(w, 180), h: Math.max(h, 210), eyebrow: p.tags.slice(0, 2).join(' · '), title: p.title, text: pick(LINES) });
    } else if (roll < 0.94) cards.push({ kind: 'text', w: Math.max(w, 180), h: Math.min(h, 160), eyebrow: pick(['Note', 'Process', 'Quote', 'Brief']), title: pick(LINES), text: pick(['— Lorem Ipsum', 'Dolor, 2024', 'Sit amet studio']) });
    else {
      const [n, label] = pick<[number, string]>([[new Date().getFullYear() - 2006, 'years teaching'], [PROJECTS.length, 'cases'], [SKILLS.length, 'skills']]);
      cards.push({ kind: 'text', w: 150, h: 150, title: String(n), text: label, big: true });
    }
  }
  // Real text cards, then the real pictures: the last to fall, so they land on top.
  cards.push({ kind: 'text', w: 210, h: 160, eyebrow: 'Fun fact', title: 'All right angles boil at 90 degrees.', text: 'Celsius only.' });
  for (const p of TABLE_PHOTOS) cards.push({ kind: 'photo', seed: 0, ...p });
  return cards;
}
