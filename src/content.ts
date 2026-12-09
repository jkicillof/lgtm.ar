// Content: the real cases and the cards that fall on the table.
// Descriptions and pictures are still placeholders until the real material is in.

export type Skill = 'UI' | 'Front-end development' | 'Logo' | 'Icons' | 'Illustration' | 'Data visualization';
/** Every skill, in the order filters will list them. */
export const SKILLS: Skill[] = ['Front-end development', 'UI', 'Logo', 'Icons', 'Illustration', 'Data visualization'];

export interface Shot {
  seed: number;
  /** Columns out of 6 the picture spans, and where it starts (1-based). */
  span: number;
  start?: number;
  /** CSS aspect ratio, e.g. '16 / 10'. Real pictures use their own, so nothing gets cropped. */
  ratio: string;
  /** A real picture (in /public); without it, generated placeholder art is shown. */
  src?: string;
  alt?: string;
  /** 'contain' for artwork that sits on a plain mat instead of filling the frame (icons, logos). */
  fit?: 'contain';
  /** A pile of pictures instead of one: three of them show, scattered, and the zoom browses them all. */
  stack?: string[];
  /** The picture's real size in px ('1270x1021'), when the frame's ratio differs or it's smaller than the zoom would scale it to. */
  size?: string;
}

export interface Project {
  id: string;
  title: string;
  /** A short line above the title saying what it is, e.g. 'Service location optimization'. */
  kicker: string;
  /** Optional second line under the title, e.g. the products inside a platform. */
  subtitle?: string;
  description: string;
  /** What I did and who built the rest, shown under the description (main cases only). */
  role: string;
  tags: Skill[];
  cover: number; // seed of the placeholder cover picture
  /** A real cover picture, used on the table's thumbnail cards. */
  coverSrc?: string;
  /** A smaller piece (a logo, a badge set, a few illustrations): shown as loose cards between the main cases. */
  minor: boolean;
  shots: Shot[];
}

/** Smaller pieces, shown as loose cards on the way instead of full cases. */
const MINOR = new Set(['agendame', 'circus', 'microtask-platform', 'fruits', 'kuvista', 'nilda-balino', 'userman', 'whimsical-farming-kit', 'preome']);

// The cases I built myself come first, then the rest grouped by kind of problem; the smaller pieces sit between the later ones.
const CASES: [title: string, tags: Skill[], subtitle?: string][] = [
  ['El Ojo de Iberoamérica platform', ['UI', 'Front-end development']],
  ['xW²', ['UI', 'Data visualization', 'Front-end development']],
  ['Avancargo', ['UI', 'Icons']],
  ['CDx', ['Illustration', 'Icons', 'UI', 'Logo', 'Data visualization']],
  ['Cepheid', ['UI', 'Icons', 'Data visualization']],
  ['Pluton', ['UI', 'Icons']],
  ['Citta', ['UI', 'Data visualization', 'Front-end development']],
  ['Commit', ['UI']],
  ['Poirot', ['Logo', 'Data visualization', 'UI', 'Icons', 'Front-end development']],
  ['Gates report', ['Data visualization']],
  ['Userman', ['Logo', 'Illustration']],
  ['Manas.tech internal tools', ['UI', 'Front-end development', 'Data visualization', 'Illustration']],
  ['Agendame', ['Logo']],
  ['InSTEDD platform', ['Data visualization', 'Logo', 'UI', 'Illustration', 'Front-end development']],
  ['Microtask platform', ['Illustration', 'Icons']],
  ['Everywear', ['UI']],
  ['Kuvista', ['Icons']],
  ['Thinkindot', ['UI']],
  ['Preome', ['UI', 'Illustration']],
  ['Sikoba', ['UI', 'Logo']],
  ['Whimsical farming kit', ['Illustration', 'Icons', 'UI']],
  ['Equilibria', ['UI', 'Illustration']],
  ['Fruits', ['Illustration']],
  ['Code games', ['UI', 'Illustration']],
  ['Circus', ['Illustration']],
  ['POAP', ['UI', 'Illustration']],
  ['Nilda Baliño', ['Illustration']],
  ['Tugboat', ['UI', 'Logo']],
];

/** My part in each case: what I designed, what I built, and who built the rest. Cases not listed get the default. */
const ROLES: Record<string, string> = {
  'el-ojo-de-iberoamerica-platform': 'Everything since 2021: the client, the project, the design and the code',
  xw2: 'Everything: design and development, on my own',
  'manas-tech-internal-tools': 'Design and development, on my own',
  citta: 'Design, plus the data visualization and chart code; the team built the rest',
  poirot: 'Logo and interface design, plus the branch visualization; the team built the rest',
  'instedd-platform': 'Art direction across the suite and a few front-end pieces; the team built the rest',
  'gates-report': 'The diagrams',
  thinkindot: 'Design; Dos al Cubo’s team built it',
};
const DEFAULT_ROLE = 'Design; the team built it';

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
  userman: 'Team access, across services',
  citta: 'Running the company by its numbers',
  'instedd-platform': 'Open-source tools for global health and humanitarian work',
  'manas-tech-internal-tools': 'Tools for salaries, roles, projects, tech and sales',
  'gates-report': 'Diagrams for a Gates Foundation report',
  thinkindot: 'A CMS for newsrooms',
  preome: 'Crowd prioritization app illustrations',
  'whimsical-farming-kit': 'A card guide to growing your own food',
  'microtask-platform': 'Illustrations and badge system',
  agendame: 'Scheduling app logo',
  equilibria: 'Game theory, played',
  fruits: 'Game characters',
  poap: 'Proof of attendance',
  circus: 'Digital painting',
  'nilda-balino': 'Poetry book cover',
  cepheid: 'Diagnostics visualization',
  cdx: 'Connected diagnostics',
  avancargo: 'Connecting trucks with cargo',
  'code-games': 'Real-time programming game',
  commit: 'Risk-aware project management',
  xw2: 'Evaluation rubrics',
  kuvista: 'Icon design for digital photogrammetry',
  pluton: 'Ordering cancer tests',
  poirot: 'Log analysis',
  sikoba: 'Credit without money',
  tugboat: 'Docker on the go',
  'el-ojo-de-iberoamerica-platform': 'Advertising awards platform',
  everywear: 'Fashion e-commerce styling',
};

/** Real descriptions, by case id (the slug of its title, e.g. 'instedd-platform'). Cases not listed show the placeholder. */
const DESCRIPTIONS: Record<string, string> = {
  'microtask-platform': 'On this microtask platform, people take on small tasks, get paid for each one, and earn badges as they go. I designed the badge system, ladders of badges where each one tops the last, from a first step to a legend, with the badges themselves generated with AI, plus the characters and illustrations around it and the backgrounds for its maps.',
  'whimsical-farming-kit': 'Whimsical farming kit is a deck of cards for growing your own vegetables, one card per plant. Each card says what the plant needs (temperature, sun, soil pH), which plants grow well beside it, how far apart to sow it, and when to plant, care for and harvest it on a turning life-cycle dial. Notches along the edges line the cards up into a planting plan. It’s a paper UI: I designed the cards and drew the vegetables.',
  preome: 'Preome is a platform where a crowd prioritizes tasks together: everyone weighs in, and the list sorts itself by what matters most to the group. I drew its illustrations, a cast of round, rubbery characters in the sky, launched out of cannons, climbing ladders and typing on laptops in mid-air.',
  'manas-tech-internal-tools': 'Manas.Tech builds its own tools to run itself, and shares them in its <a href="https://manas.tech/labs/" target="_blank" rel="noopener">lab</a>. The <strong>Tech radar</strong> maps which technologies the team has adopted, is assessing or is just trying, and who knows each one. With no fixed titles, the <strong>Career garden</strong> shows who is responsible, accountable, consulted or informed for every function, as a RACI table and as a garden. Pay is worked out in the open: the <strong>Competencies rubric</strong> tracks each person’s growth across areas, tracks and milestones; and the <strong>Compensation tool</strong> adds up basic salary by country, competencies, role and peer review. The <strong>Project genome</strong> scores how well each project fits what the team likes doing, and the <strong>Proposal builder</strong> assembles client proposals from ready-made blocks, with roadmap, scope diagrams, case studies and budget. I designed and built these tools on my own, full stack, from the interfaces and their charts to the back end. Citta, Commit and Tugboat have their own pages here.',
  'instedd-platform': 'InSTEDD builds open-source tools for health and humanitarian teams working where resources are scarce, and Manas.Tech built many of them with InSTEDD. I was art director across the suite: I designed their logos, as one set, their interfaces and the illustrations that go with them, and built a few small front-end pieces. <strong>AIDA</strong>, made with the World Food Programme, lets humanitarian staff build their own chatbots for Messenger or Telegram, with skills, decision trees, language detection and a person stepping in when the bot can’t answer; its first bot served families in the Kakuma refugee camp, in Kenya. <strong>Surveda</strong>, made for the Bloomberg Philanthropies Data for Health Initiative together with CDC and RTI epidemiologists, designs and runs surveys on non-communicable diseases by SMS, voice calls and web; its first five countries completed 23,682 interviews. <strong>Planwise</strong>, made with Concern Worldwide, maps how long it takes people to reach care, and suggests where to build or upgrade health facilities to reach the most mothers and babies within a budget.',
  citta: 'Citta is the internal tool <a href="https://manas.tech/labs/internal-tools/citta/" target="_blank" rel="noopener">Manas.Tech</a> runs on. It follows the company’s money and time in one place: a financial model that pours hours worked into billing, costs, salaries, taxes and reserves; scenarios that project billable hours against inflation, devaluation and fee rises; each person’s availability, billable or not, against those targets; and every expense, approved, spent or pending. I designed its interface and charts, and coded its data visualizations.',
  'gates-report': 'A set of diagrams for a report to the Gates Foundation on public health information systems in India. They map how patients, clinics and health programs connect through telemedicine, record systems and TB tracking; how surveillance data flows from its sources into a shared database and back out as alerts and analysis; and how separate systems get integrated, one rinse-and-repeat loop at a time.',
  thinkindot: 'Thinkindot is a content management system built from scratch for newsrooms by <a href="https://www.dosalcubo.com/thinkindot-cms" target="_blank" rel="noopener">Dos al Cubo</a>. Editors write and tag each story, choose how it shows on every front page it goes to, and build those front pages live, dropping stories into templates while the rest of the newsroom works alongside. I designed its interface: the story editor, the front-page builder and the template library.',
  userman: 'Userman manages your teams across services: who has access to what on Google, Slack, GitHub, Trello and the rest, from one place. I designed its logo, a one-eyed octopus with a tentacle for each service, and a set of illustrations for the app.',
  agendame: 'The logo for Agendame (“book me” in Spanish), a scheduling app. The “me” sits on a calendar page, tilted along one line that runs from the base of the word, through the ear of the “g”, to the page’s rings.',
  equilibria: 'Equilibria is an app for groups to play the classics of game theory, like the pirates game, where the captain proposes how to split the treasure and the crew votes on it; the public goods game, where everyone chooses how much to put in a shared pot that is multiplied and split, and can then reward or punish the others; or guessing two thirds of the average. The host sets the rules and follows every round as it plays out. I designed the interface, an icon for each game and the line drawings behind them.',
  fruits: 'Character design for a mobile game: a small cast of creatures built from flat, simple shapes.',
  poap: '<a href="https://poap.xyz/" target="_blank" rel="noopener">POAP</a>, the Proof of Attendance Protocol, turns being there into a badge: each event mints its own as a digital collectible on the blockchain, attendees claim it by tapping an NFC beacon (or with a secret word), and keep it in their badge collection. I worked on the app’s screens and drew a set of city illustrations for it.',
  circus: 'A small circus of characters I painted to try digital painting, after years of working in watercolour and acrylic.',
  'nilda-balino': 'An illustration I painted digitally for the cover of a poetry book by Nilda Baliño.',
  cepheid:
    'Manas.Tech and InSTEDD built RemoteXpert for Cepheid: a platform that gathers the results of Cepheid’s GeneXpert diagnostic machines around the world and turns them into dashboards for each audience. Doctors follow disease trends, engineers keep the machines running and trainers spot human error, each seeing only what they’re allowed to. I designed its interface, its dashboards and their icons. It started as a tuberculosis pilot in South Africa and India and grew to more than 2.5 million tests.',
  cdx:
    'CDx (Connected Diagnostics), an initiative by InSTEDD and FIND, connects diagnostic devices so their results reach the people who need them: patients are notified sooner, by SMS where there’s no internet, and health systems can spot outbreaks earlier. I designed the platform’s interface, identity, icons and illustrations. The team ran pilots in tuberculosis labs in Vietnam, Peru and India, and I spent ten days in Geneva with the FIND team writing user stories and storyboards.',
  'el-ojo-de-iberoamerica-platform':
    'El Ojo de Iberoamérica is one of the biggest advertising creativity awards in Latin America: more than 3,200 pieces from 500 agencies in 25 countries, judged by 300 industry professionals. With Manas.Tech, I built its first app in 2005, a Flash app on a DVD, and several versions after it on the web; then, for a while, I only maintained its design, until, in 2021, I took on the whole project myself. That first year I redesigned and rebuilt it from scratch as three apps in a little over three months: one for agencies to register their pieces and upload their media, one for judges to watch, vote or abstain, and one for press and public to browse the winners. Manas.Tech developers reviewed my code and helped me model the database at the start; since then I’ve run it alone: I manage the project, handle the relationship with the client, and do all the UX, design and development, since 2026 with AI speeding up the coding. It runs on Next.js, React and TypeScript, with a shared component library, Airtable, S3, Mercado Pago and PayPal, and a NestJS and Postgres backend. I also made a separate app for its young talent awards, and redrew the festival’s logo on the golden ratio.',
  everywear:
    'Everywear is “technology that thinks like a fashion editor”: shoppers list what’s already in their closet, and the platform builds outfits for work, dinner or an evening out by combining their own clothes with pieces from a retailer’s catalog. I designed the interfaces of the tools behind it, like the one retailers use to tag their catalog by season, style and body type. About 120,000 women have used it, and shoppers who did converted up to five times more and spent three times as much per order.',
  pluton:
    'Pluton is Biomakers’ web and mobile platform for physicians to request molecular tests for their cancer patients. Manas.Tech took it over from a previous vendor in mid-2020, fixed the interface on desktop and mobile, moved the backend from PHP to Python and had it in production in under three months. I designed the dashboard of studies by status, tumor and marker, a search with filters on more than 15 data points, and the back office.',
  poirot:
    'Poirot is an open-source set of tools for collecting and analysing logs, built for InSTEDD. Log entries are grouped into activities, like everything a web request triggered, and Poirot follows them across threads, processes and even applications. I designed its logo and interface, from the activity timeline to the detail view that draws each activity’s process hierarchy next to its log entries, and coded that branch visualization myself.',
  sikoba:
    'Sikoba is an IOU platform: people in a community grant each other credit lines and settle up months later, so local trade keeps going even when cash is short. The challenge was to turn a trust-based economic model into an app anyone could use. Stores sign up by printing a poster with a QR code, and when two people have no credit line between them, the app finds a path through people they both trust. I designed its interface and its logo.',
  tugboat:
    'Tugboat was the first iPhone app for managing Docker Cloud, built because Manas.Tech’s engineers wanted to watch their deployments from one screen, on the move. It talks straight to Docker Cloud’s API: switch between accounts with a tap, start or stop whole stacks, and follow service logs in real time. I designed its interface, its logo and a simple icon set for getting around. Shortly after it reached the App Store, Docker Cloud shut down, and the little Tugboat was left to drift.',
  kuvista:
    'KuVista is a digital photogrammetric plotter Manas.Tech built for Aeromapa, an Argentine aerial mapping company: desktop software to turn stereo aerial photographs into 3D data, terrain models, contours and orthophotos. It handles huge images as fluidly as an analytical plotter, with nothing more than a mouse (the wheel moves in Z), a keyboard and a single monitor. I designed its icon system, a dense set of tools that had to stay legible at a glance.',
  xw2:
    'An internal app I designed and built for the Wolkowicz chair, where I teach Graphic Design 2 at the University of Buenos Aires, to normalize how we evaluate students using analytic, generic and longitudinal rubrics. Since 2026 AI has sped up its development, and I played around a little with generative AI to give its 404 page a random picture on every visit. It runs on Next.js, React and TypeScript, with Airtable and Google Drive, and its code is <a href="https://github.com/jkicillof/wolko-rubric" target="_blank" rel="noopener">on GitHub</a>. It’s also the subject of my thesis for a specialization in university teaching (<a href="https://drive.google.com/file/d/1vfd5hPMIl5k3_hYaV8SrIQR_gjDMaYvA/view" target="_blank" rel="noopener">in Spanish</a>).',
  commit:
    'Projects rarely fail to ship; they ship late, over budget and with less than promised, and nobody ends up happy. Commit is an internal tool at Manas that, instead of just tracking where the time went, watches the risk around every commitment and warns you before a deviation happens, not after. Scope mode organizes a project’s activities hierarchically, and in estimation mode each team member gives their own estimate and how confident they are in it, without being biased by the rest. I designed its interface.',
  'code-games':
    'Code Games is a real-time programming game: you code the behaviour of a spaceship and battle other players, changing your strategy while the match is on. It’s built on Ruby to keep the entry barrier low for people new to programming. I designed its interface and drew its look, a nod to 80s arcades like Galaga and Space Invaders, down to a custom 404. Its tournaments had more than 100 players at once, and it’s still used to teach the basics of coding.',
  avancargo:
    'Avancargo connects trucks with cargo across Latin America: shippers post what they need moved, and carriers, from big fleets to independent truckers, bid on it directly, without middlemen. Manas.Tech built the whole platform from scratch, with a working version in under two and a half months; I designed the interfaces of both its parts, a web app for shippers and a mobile app for drivers. Today it has more than 20,000 trucks and 5,000 companies on board.',
};
/** Short summaries for link previews (at most 100 characters, as LinkedIn suggests), by case id. */
export const SUMMARIES: Record<string, string> = {
  avancargo: 'Avancargo connects trucks with cargo in Latin America. I designed its web and mobile interfaces.',
  cdx: 'CDx connects diagnostic devices to health systems. I designed its interface, identity and icons.',
  cepheid: 'RemoteXpert turns Cepheid’s diagnostic results into dashboards. I designed its interface and icons.',
  citta: 'Citta follows Manas.Tech’s money and time in one place. I designed it and coded its charts.',
  'code-games': 'A real-time game where you code a spaceship to battle other players. I designed its interface.',
  commit: 'Commit warns about project risk before a deviation happens. I designed its interface.',
  'el-ojo-de-iberoamerica-platform': 'One of Latin America’s biggest advertising awards. I run its platform alone, from client to code.',
  equilibria: 'An app for groups to play the classics of game theory. I designed its interface and illustrations.',
  everywear: 'Everywear builds outfits from shoppers’ own closets. I designed the interfaces of its tools.',
  'gates-report': 'Diagrams for a Gates Foundation report on public health information systems in India.',
  'instedd-platform': 'Open-source tools for global health and humanitarian work. I was art director across the suite.',
  'manas-tech-internal-tools': 'The tools Manas.Tech runs on, from a tech radar to a career garden. I designed and built them.',
  pluton: 'Biomakers’ platform for requesting molecular tests for cancer patients. I designed its interface.',
  poap: 'POAP turns attending an event into a collectible badge. I worked on its screens and illustrations.',
  poirot: 'Open-source tools for collecting and analysing logs. I designed its logo and interface.',
  sikoba: 'Sikoba lets communities grant each other credit lines. I designed its interface and logo.',
  thinkindot: 'A content management system for newsrooms, by Dos al Cubo. I designed its interface.',
  tugboat: 'The first iPhone app for managing Docker Cloud. I designed its interface, logo and icons.',
  xw2: 'An app I designed and built for evaluating design students with rubrics at UBA.',
};
/** Real galleries and covers, by case id. Cases not listed show placeholder art. */
const GALLERIES: Record<string, Omit<Shot, 'seed'>[]> = {
  'microtask-platform': [
    { stack: Array.from({ length: 4 }, (_, k) => `/projects/microtask-platform/badges/kit-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The kit ladder: a ranger hat, binoculars, a backpack and a flag on a summit' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/glory-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The glory ladder: a banner, a flag on a plinth, a laurel wreath, a bust, a warrior statue and a colossus over a harbour' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/treasure-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The treasure ladder: a coin, a money bag, a safe, a chest, a dragon on its hoard and a golden temple' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/light-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The light ladder: a match, a candle, a campfire, a lantern, a lighthouse and a sun stone' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/craft-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The craft ladder: an origami crane, a fountain pen, a target, a glass vase, a ring and a jewelled egg' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/navigation-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The navigation ladder: a compass, a helm pendant, a surveyor’s telescope, a map, a globe and an armillary sphere' },
    { stack: Array.from({ length: 5 }, (_, k) => `/projects/microtask-platform/badges/legends-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The legends ladder: a sword through a knot, a lion skin, a three-headed dog, a gorgon and a kraken' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/shelter-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The shelter ladder: a sleeping bag, a tent, a camp, a log cabin, a fort and a castle on a mountain' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/speed-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The speed ladder: a lizard running on water, a hummingbird, a dolphin, a gazelle, a cheetah and a falcon' },
    { stack: Array.from({ length: 6 }, (_, k) => `/projects/microtask-platform/badges/restoration-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'The restoration ladder: a patched teddy bear, a pocket watch, a classic car, a portrait on an easel, a mended column and a phoenix' },
    { stack: Array.from({ length: 14 }, (_, k) => `/projects/microtask-platform/badges/single-${k + 1}.webp`), ratio: '1 / 1', size: '512x512', span: 2, alt: 'Badges of their own: a maze, a gold pan, a machete, a padlock, an instant camera, a mended bowl, a parachutist, a coconut drink, an owl, a rescue dog, an ant in amber, scales, a chameleon and a cookie jar' },
    { src: '/projects/microtask-platform/crew.webp', ratio: '1 / 1', size: '894x526', fit: 'contain', span: 2, alt: 'The crew: five explorers, arm in arm' },
    { src: '/projects/microtask-platform/scout.webp', ratio: '1 / 1', size: '886x602', fit: 'contain', span: 2, alt: 'A scout pointing the way through binoculars' },
    { src: '/projects/microtask-platform/traveler.webp', ratio: '1 / 1', size: '407x521', fit: 'contain', span: 2, alt: 'A traveller carrying all her gear' },
    { src: '/projects/microtask-platform/map-reader.webp', ratio: '1 / 1', size: '416x542', fit: 'contain', span: 2, alt: 'A kid reading a treasure map' },
    { src: '/projects/microtask-platform/camper.webp', ratio: '1 / 1', size: '743x491', fit: 'contain', span: 2, alt: 'A camper having a coffee by the stove' },
    { src: '/projects/microtask-platform/archaeologist.webp', ratio: '1 / 1', size: '605x480', fit: 'contain', span: 2, alt: 'An archaeologist brushing off a jug' },
    { src: '/projects/microtask-platform/signpost.webp', ratio: '1 / 1', size: '426x623', fit: 'contain', span: 2, alt: 'A signpost with a skull at its foot' },
    { src: '/projects/microtask-platform/climber.webp', ratio: '1 / 1', size: '1304x2451', fit: 'contain', span: 2, alt: 'A climber on an ice wall' },
    { src: '/projects/microtask-platform/lighthouse-keeper.webp', ratio: '1 / 1', size: '698x1758', fit: 'contain', span: 2, alt: 'A keeper waving from a lighthouse' },
    { src: '/projects/microtask-platform/seagull.webp', ratio: '1 / 1', size: '480x298', fit: 'contain', span: 2, alt: 'A seagull' },
    { src: '/projects/microtask-platform/submarine.webp', ratio: '1 / 1', size: '740x450', fit: 'contain', span: 2, alt: 'A toy submarine' },
    { src: '/projects/microtask-platform/rocket.webp', ratio: '1 / 1', size: '587x688', fit: 'contain', span: 2, alt: 'An astronaut next to a rocket' },
    { src: '/projects/microtask-platform/astronaut.webp', ratio: '1 / 1', size: '426x388', fit: 'contain', span: 2, alt: 'An astronaut floating on a tether' },
    { src: '/projects/microtask-platform/ufo.webp', ratio: '1 / 1', size: '920x1124', fit: 'contain', span: 2, alt: 'An alien in a flying saucer' },
    { src: '/projects/microtask-platform/mission-control.webp', ratio: '1 / 1', size: '506x568', fit: 'contain', span: 2, alt: 'Mission control' },
    { src: '/projects/microtask-platform/blueprint.webp', ratio: '1 / 1', size: '710x588', fit: 'contain', span: 2, alt: 'A designer drawing at a drafting table' },
    { src: '/projects/microtask-platform/map-forest.webp', ratio: '2048 / 768', size: '2048x768', span: 6, alt: 'A forest with cabins, tents and campfires along a river' },
    { src: '/projects/microtask-platform/map-ice.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'An ice field with igloos, penguins and polar bears' },
    { src: '/projects/microtask-platform/map-desert.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'A desert with a pyramid, oases and camels' },
    { src: '/projects/microtask-platform/map-ocean.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'An ocean with islands, sharks and a skeleton rowing a boat' },
    { src: '/projects/microtask-platform/map-jungle.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'A jungle with rivers, ruins and monkeys' },
    { src: '/projects/microtask-platform/map-mountain.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'A trail up into the snow, with tents, eagles and a yeti' },
    { src: '/projects/microtask-platform/map-lava.webp', ratio: '2048 / 768', size: '2048x768', span: 3, alt: 'Lava fields around an altar' },
    { src: '/projects/microtask-platform/diver.webp', ratio: '2880 / 1920', span: 6, alt: 'A diver on the sea floor, linked to a boat above, next to an octopus guarding a chest' },
  ],
  'whimsical-farming-kit': [
    { src: '/projects/whimsical-farming-kit/cards.webp', ratio: '2408 / 1808', span: 6, alt: 'Radish, tomato, cucumber and onion cards laid out, with notes on how to read them: what you can grow, when to plant and harvest, beneficial companions and how far apart to sow' },
    { src: '/projects/whimsical-farming-kit/vegetables.svg', ratio: '569.62 / 728.99', span: 4, start: 2, fit: 'contain', alt: 'Vegetable illustrations: a butternut squash, a cucumber, an ear of corn, a carrot, a head of garlic, a tomato and broccoli' },
  ],
  preome: [
    { src: '/projects/preome/cannon.webp', ratio: '734 / 857', size: '734x857', span: 3, alt: 'A character in a red suit peeking out of a cannon with a lit fuse' },
    { src: '/projects/preome/laptops.webp', ratio: '884 / 874', size: '884x874', span: 3, alt: 'One character floats above the clouds typing on a laptop while another, in blue, looks up from his own' },
    { src: '/projects/preome/mailbox.webp', ratio: '450 / 542', size: '450x542', span: 2, alt: 'A mailbox with its red flag up' },
    { src: '/projects/preome/wave.webp', ratio: '577 / 620', size: '577x620', span: 2, alt: 'The character waving from a ladder' },
    { src: '/projects/preome/thinking.webp', ratio: '562 / 617', size: '562x617', span: 2, alt: 'The character on the ladder, thinking' },
    { src: '/projects/preome/fallen.webp', ratio: '731 / 593', size: '731x593', span: 2, start: 3, alt: 'The blue character fallen head-first into a cracked floor, his hat beside him' },
  ],
  'manas-tech-internal-tools': [
    { src: '/projects/manas-tools/tech-radar-radar.webp', ratio: '1545 / 933', span: 3, alt: 'Tech radar: technologies plotted by stage of adoption, with Crystal selected and the people who know it' },
    { src: '/projects/manas-tools/tech-radar-staff.webp', ratio: '1545 / 933', span: 3, alt: 'Tech radar: each person and the technologies they have worked with' },
    { src: '/projects/manas-tools/career-garden-raci.webp', ratio: '1920 / 1244', span: 3, alt: 'Career garden: the RACI table of every function and role, and the people in each role' },
    { src: '/projects/manas-tools/career-garden-garden.webp', ratio: '1920 / 1244', span: 3, alt: 'Career garden: one person’s roles drawn as a garden of paths and trees' },
    { src: '/projects/manas-tools/rubrics-dashboard.webp', ratio: '1491 / 1203', span: 3, alt: 'Competencies rubric: a person’s level, its composition and a snowflake of every track, with the signals for Mobile' },
    { src: '/projects/manas-tools/rubrics-review.webp', ratio: '1491 / 934', span: 3, alt: 'Competencies rubric: asking teammates to review a track' },
    { src: '/projects/manas-tools/compensation-1.webp', ratio: '1571 / 931', span: 3, alt: 'Compensation tool: basic salary set by the cost of living in each country' },
    { src: '/projects/manas-tools/compensation-2.webp', ratio: '1571 / 931', span: 3, alt: 'Compensation tool: the competencies component, track by track' },
    { src: '/projects/manas-tools/project-genome.webp', ratio: '1918 / 932', span: 3, alt: 'Project genome: a project’s traits on a radar against what the team prefers, with its overall fit score' },
    { src: '/projects/manas-tools/proposal-1.webp', ratio: '1919 / 933', span: 3, alt: 'Proposal builder: the roadmap section, with phases and a timeline' },
    { src: '/projects/manas-tools/proposal-2.webp', ratio: '1919 / 933', span: 3, alt: 'Proposal builder: scope, with a diagram drawn in Mermaid' },
    { src: '/projects/manas-tools/proposal-3.webp', ratio: '1919 / 933', span: 3, alt: 'Proposal builder: a related case study with its gallery' },
    { src: '/projects/manas-tools/proposal-4.webp', ratio: '1919 / 933', span: 3, alt: 'Proposal builder: budget settings, from production readiness to design reviews' },
  ],
  'instedd-platform': [
    { src: '/projects/instedd/logos.webp', ratio: '1950 / 1354', span: 6, fit: 'contain', alt: 'The logos, as one family: HealthCheck, Resource Map, Surveda, Aida, Verboice and Planwise' },
    { src: '/projects/instedd/aida-analytics.webp', ratio: '1920 / 1118', span: 6, alt: 'AIDA: a bot’s analytics, active users, messages and the use of each skill' },
    { src: '/projects/instedd/aida-decision-tree.webp', ratio: '1920 / 1626', span: 3, alt: 'AIDA: a decision tree skill, guiding the user through questions' },
    { src: '/projects/instedd/aida-language-detector.webp', ratio: '1920 / 1400', span: 3, alt: 'AIDA: the language detector, so each user is answered in their own language' },
    { src: '/projects/instedd/aida-human-override.webp', ratio: '1920 / 2211', span: 3, alt: 'AIDA: human override, forwarding the conversation to a person on certain keywords or hours' },
    { src: '/projects/instedd/aida-test.webp', ratio: '1920 / 1739', span: 3, alt: 'AIDA: trying the bot out in a chat window' },
    { src: '/projects/instedd/aida-variables.webp', ratio: '1920 / 1327', span: 3, alt: 'AIDA: variables, with their values per language' },
    { src: '/projects/instedd/aida-log-detail.webp', ratio: '1920 / 1501', span: 3, alt: 'AIDA: the log of a skill, occurrences over time and who triggered it' },
    { src: '/projects/instedd/surveda-surveys.webp', ratio: '1920 / 2024', span: 3, alt: 'Surveda: every survey in a project, with its progress toward target' },
    { src: '/projects/instedd/surveda-schedule.webp', ratio: '1920 / 2030', span: 3, alt: 'Surveda: setting up a survey, step by step, here the call schedule' },
    { src: '/projects/instedd/surveda-cockpit.webp', ratio: '1920 / 3566', span: 2, start: 2, alt: 'Surveda: a running survey’s overview, completes, success rate, retries and queue size' },
    { src: '/projects/instedd/surveda-questionnaire.webp', ratio: '1920 / 2428', span: 3, alt: 'Surveda: the questionnaire editor, one question for SMS, voice and web at once' },
    { src: '/projects/instedd/surveda-modes.webp', ratio: '1920 / 1736', span: 3, alt: 'Surveda: a questionnaire’s contents in each mode and language' },
    { src: '/projects/instedd/surveda-channels.webp', ratio: '1920 / 1451', span: 3, alt: 'Surveda: a channel’s usage, calls and messages by week' },
    { src: '/projects/instedd/planwise-projects.webp', ratio: '1920 / 1739', span: 3, alt: 'Planwise: projects by country, each with its map of coverage' },
    { src: '/projects/instedd/planwise-actions.webp', ratio: '1920 / 1739', span: 3, alt: 'Planwise: the actions a plan may take, building new facilities or upgrading existing ones, on a map of Kenya' },
    { src: '/projects/instedd/planwise-scenarios-chart.webp', ratio: '1920 / 1358', span: 3, alt: 'Planwise: suggested scenarios, plotted by cost against people reached' },
    { src: '/projects/instedd/planwise-subscenario.webp', ratio: '1920 / 1271', span: 3, alt: 'Planwise: one scenario on the map, with the facilities it builds and the people it reaches' },
    { src: '/projects/instedd/ill-office.svg', ratio: '150 / 113', span: 3, fit: 'contain', alt: 'Illustration: a health worker at a laptop, two colleagues standing by, on a yellow floor' },
    { src: '/projects/instedd/ill-clinic.svg', ratio: '162 / 130', span: 3, fit: 'contain', alt: 'Illustration: a doctor crouching by a drip stand, a mother with her children and a hen' },
    { src: '/projects/instedd/ill-lab.svg', ratio: '148 / 127', span: 3, fit: 'contain', alt: 'Illustration: a lab technician at a microscope, another reading a sample, a third crouching on green floors' },
    { src: '/projects/instedd/ill-families.svg', ratio: '158 / 139', span: 3, fit: 'contain', alt: 'Illustration: an old man with a cane, a baby and a pregnant woman, each on their own coloured floor' },
  ],
  citta: [
    { src: '/projects/citta/financial-model.webp', ratio: '966 / 738', span: 6, alt: 'The financial model: a Sankey diagram from hours to billing, then costs, salaries, contributions, expenses, taxes and reserves, with a sparkline for each line item' },
    { src: '/projects/citta/scenarios.webp', ratio: '966 / 694', span: 3, alt: 'Scenarios: estimated billable hours against baseline, average and ideal rises, from exchange rate, devaluation, inflation and margin' },
    { src: '/projects/citta/availability.webp', ratio: '966 / 609', span: 3, alt: 'Availability: one person’s billable, non-billable and uncovered hours by week, against the rise targets' },
    { src: '/projects/citta/expenses.webp', ratio: '966 / 1079', span: 4, start: 2, alt: 'Expenses: a bar of unknown, approved, spent and pending, over a table of each expense with its receipts expanded' },
  ],
  'gates-report': [
    { src: '/projects/gates-report/surveillance.webp', ratio: '2312 / 2107', span: 3, size: '2312x2107', alt: 'Surveillance cycle: data sources from health programs to the general population feed a surveillance database, which returns operational outputs through expert analysis, research and crowdsourcing' },
    { src: '/projects/gates-report/telemedicine.webp', ratio: '2195 / 2072', span: 3, size: '2195x2072', alt: 'A patient reaches health and care centers by video or voice consultation through WHP Telemedicine, with records in REMEDI and TB adherence tracked in MOTECH' },
    { src: '/projects/gates-report/health-facilities.webp', ratio: '1949 / 1682', span: 3, size: '1949x1682', alt: 'Mother and children and WHP health facilities, linked to the REMEDI, TB tracking and MOTECH databases' },
    { src: '/projects/gates-report/metadata-pump.webp', ratio: '1677 / 1676', span: 3, size: '1677x1676', alt: 'Metadata repository as a metaphor: systems are pumps, data is water, databases are buckets' },
    { src: '/projects/gates-report/integration-loop.webp', ratio: '2100 / 2113', span: 4, start: 2, size: '2100x2113', alt: 'The integration loop: guess the standards, implement, find problems, integrate, choose standards and refactor, until systems interoperate' },
  ],
  thinkindot: [
    { src: '/projects/thinkindot/front-page.webp', ratio: '1440 / 1525', span: 6, alt: 'Editing a live front page: a featured block selected over the page, with Publish and the editors working on it at the top' },
    { src: '/projects/thinkindot/story.webp', ratio: '1440 / 1705', span: 3, alt: 'The story editor: kicker, headline, summary, gallery and body, with authors, comments, tags and categories on the side' },
    { src: '/projects/thinkindot/placements.webp', ratio: '1440 / 1705', span: 3, alt: 'The same story previewed in every front-page module it can take, site by site, ticked on or off' },
    { src: '/projects/thinkindot/templates.webp', ratio: '1440 / 1415', span: 4, start: 2, alt: 'The template library: front-page layouts by section, with the published ones marked' },
  ],
  userman: [
    { src: '/projects/userman/logo-sheet.svg', ratio: '496.8 / 230.68', span: 6, alt: 'The Userman logo: a purple, one-eyed octopus next to the name and the line “Your teams, across services”, with its construction drawn small underneath' },
    { src: '/projects/userman/integrations.webp', ratio: '2380 / 1614', span: 6, alt: 'A power strip with a coloured cable plugged in for each service: Google, Slack, Twitter, GitHub, Trello and Bitbucket' },
    { src: '/projects/userman/alarm.webp', ratio: '792 / 822', size: '792x822', span: 2, alt: 'An alarm bell' },
    { src: '/projects/userman/robot-arm.webp', ratio: '792 / 822', size: '792x822', span: 2, alt: 'A robot arm picking up a user' },
    { src: '/projects/userman/battery.webp', ratio: '792 / 822', size: '792x822', span: 2, alt: 'A battery in its clamp' },
    { src: '/projects/userman/support.webp', ratio: '792 / 821', size: '792x821', span: 2, alt: 'A support badge with service icons' },
    { src: '/projects/userman/rocket.webp', ratio: '792 / 821', size: '792x821', span: 2, alt: 'A rocket taking off' },
    { src: '/projects/userman/plug.webp', ratio: '792 / 821', size: '792x821', span: 2, alt: 'A plug in a wall socket' },
  ],
  agendame: [
    { src: '/projects/agendame/logo-sheet.svg', ratio: '501.39 / 270.33', span: 6, alt: 'The Agendame logo: “agenda” in dark grey, and “me” in white on a red, tilted calendar page, with its construction drawn small underneath' },
  ],
  equilibria: [
    { src: '/projects/equilibria/new-game.webp', ratio: '1008 / 1263', span: 4, start: 2, alt: 'Setting up a new pirates game: players, rounds and rules, with the game explained alongside' },
    { src: '/projects/equilibria/proposal.webp', ratio: '1008 / 873', span: 3, alt: 'The pirates game: the captain’s proposal for splitting the coins, to accept or reject' },
    { src: '/projects/equilibria/accepted.webp', ratio: '1008 / 873', span: 3, alt: 'The proposal was accepted: who got what, and who was thrown overboard' },
    { src: '/projects/equilibria/goods-setup.webp', ratio: '966 / 1445', span: 3, alt: 'Setting up a public goods game: players, rounds, breaks, the pot multiplier, and whether rewards and punishments are allowed' },
    { src: '/projects/equilibria/goods-overview.webp', ratio: '966 / 1205', span: 3, alt: 'The host’s view of a public goods game: each player’s contribution, retribution, rewards and punishments, round by round, with the rules editable between rounds' },
    { src: '/projects/equilibria/goods-contribution.webp', ratio: '966 / 747', span: 2, alt: 'A player chooses how many tokens to put in the public pot' },
    { src: '/projects/equilibria/goods-round.webp', ratio: '966 / 747', span: 2, alt: 'Round finished: your share of the pot, and what everyone else put in' },
    { src: '/projects/equilibria/goods-retribution.webp', ratio: '966 / 747', span: 2, alt: 'Rewards and punishments round: tokens given to the contributors or taken from those who held back' },
    { src: '/projects/equilibria/guess-lobby.webp', ratio: '966 / 703', span: 2, alt: 'Guess 2/3 of the average: waiting for players, with a link to share' },
    { src: '/projects/equilibria/guess-play.webp', ratio: '966 / 703', span: 2, alt: 'Guess 2/3 of the average: choosing a number between 0 and 100' },
    { src: '/projects/equilibria/guess-results.webp', ratio: '966 / 703', span: 2, alt: 'Guess 2/3 of the average: every guess on a scale, with the average, two thirds of it and a dart on the board' },
    { src: '/projects/equilibria/icons.svg', ratio: '473.96 / 245.5', span: 4, alt: 'An icon for each game: a blackboard, a stag, champagne, a pirate flag, a cake, a gavel and a stack of coins' },
    { src: '/projects/equilibria/drawings.webp', ratio: '1787 / 1823', span: 2, alt: 'Line drawings for the games’ backgrounds: a head, an office chair, mechanisms and a vault door' },
  ],
  fruits: [
    { src: '/projects/fruits/bug.svg', ratio: '1 / 1', span: 2, fit: 'contain', alt: 'A small purple bug' },
    { src: '/projects/fruits/lobster.svg', ratio: '1 / 1', span: 2, fit: 'contain', alt: 'A red lobster with raised claws' },
    { src: '/projects/fruits/orange-monster.svg', ratio: '1 / 1', span: 2, fit: 'contain', alt: 'A shaggy orange monster with horns' },
    { src: '/projects/fruits/slug.svg', ratio: '1 / 1', span: 2, fit: 'contain', alt: 'A yellow slug, mouth wide open' },
    { src: '/projects/fruits/sea-creature.svg', ratio: '1 / 1', span: 2, fit: 'contain', alt: 'A green sea monster with a worried face' },
  ],
  poap: [
    { src: '/projects/poap/collection-dark.webp', ratio: '720 / 1280', size: '720x1280', span: 2, alt: 'My collection: every badge you’ve claimed, by year, under your wallet address' },
    { src: '/projects/poap/claim-nfc.webp', ratio: '720 / 1280', size: '720x1280', span: 2, alt: 'Claiming a badge by tapping the phone on the event’s NFC beacon' },
    { src: '/projects/poap/crane.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: a crane truck stacking coloured blocks in front of a city' },
    { src: '/projects/poap/cathedral-bus.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: an equestrian statue, a cathedral and a double-decker bus' },
    { src: '/projects/poap/billboard.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: a street of shops under a big yellow billboard' },
    { src: '/projects/poap/landmarks.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: a clock tower, a Ferris wheel and a needle tower' },
    { src: '/projects/poap/skyline.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: a skyline sketched in outline, with one building in colour' },
    { src: '/projects/poap/coming-soon.svg', ratio: '300 / 156', span: 3, alt: 'Illustration: a tower crane holding up a Coming soon sign' },
  ],
  circus: [
    { src: '/projects/circus/ringmaster.webp', ratio: '1746 / 2217', size: '1746x2217', span: 4, start: 2, alt: 'The ringmaster: a round belly with one button, a towering top hat and curled moustache' },
    { src: '/projects/circus/strongman.webp', ratio: '2400 / 2236', size: '2400x2236', span: 3, alt: 'The strongman: a tiny man with enormous arms and a sweeping moustache lifts a barbell' },
    { src: '/projects/circus/clown.webp', ratio: '2052 / 2400', size: '2052x2400', span: 3, alt: 'The clown: his head floats open above his jaw, tongue out' },
  ],
  'nilda-balino': [
    { src: '/projects/nilda-balino/cover-illustration.webp', ratio: '1587 / 2400', size: '1587x2400', span: 4, start: 2, alt: 'A woman in a purple dress rides side-saddle on a pale horse made of mist, holding a quill as a whip, over a faint village' },
  ],
  cepheid: [
    { src: '/projects/cepheid/screen-01.webp', ratio: '1270 / 1021', span: 6, alt: 'Home: system performance by cartridge type, compared with other laboratories' },
    { src: '/projects/cepheid/screen-02.webp', ratio: '1190 / 1883', span: 3, alt: 'Test analysis: a dashboard where every demographics table filters the rest' },
    { src: '/projects/cepheid/screen-03.webp', ratio: '1190 / 1473', span: 3, alt: 'Test correlation: a scatterplot matrix comparing diseases' },
    { src: '/projects/cepheid/icons.svg', ratio: '493 / 361', span: 4, fit: 'contain', alt: 'The icon system, drawn on a keyline grid' },
    { src: '/projects/cepheid/screen-04.webp', ratio: '1190 / 943', span: 3, alt: 'Labs: where the laboratories are, on a map' },
    { src: '/projects/cepheid/screen-05.webp', ratio: '1190 / 1113', span: 3, alt: 'Sharing request: asking another organization for access to its results' },
  ],
  cdx: [
    { src: '/projects/cdx/screen-02.webp', ratio: '1272 / 1130', span: 3, alt: 'Device models edition: manufacturers update and define device models' },
    { src: '/projects/cdx/screen-04.webp', ratio: '1272 / 1240', span: 3, alt: 'Sites hierarchy map view: health centres and hospitals by location' },
    { src: '/projects/cdx/screen-01.webp', ratio: '1272 / 2700', span: 3, alt: 'Selected context status: finding a hospital or healthcare provider by location' },
    { src: '/projects/cdx/screen-03.webp', ratio: '1272 / 1686', span: 3, alt: 'Bug fixing manifests: a detailed log of how device data is handled' },
    { src: '/projects/cdx/logo.svg', ratio: '1 / 1', size: '474x229', span: 2, fit: 'contain', alt: 'The CDx logo' },
    { src: '/projects/cdx/icons.svg', ratio: '1 / 1', size: '448x427', span: 2, fit: 'contain', alt: 'The icon system: 2px weight on a 72px grid' },
    { src: '/projects/cdx/icon-grid.svg', ratio: '1 / 1', size: '289x289', span: 2, fit: 'contain', alt: 'An icon on its keyline grid' },
    { src: '/projects/cdx/illustration.svg', ratio: '347 / 110', size: '347x84', span: 6, fit: 'contain', alt: 'Illustration: from lab devices to the cloud to health workers' },
  ],
  'el-ojo-de-iberoamerica-platform': [
    { src: '/projects/el-ojo/voting-category.webp', ratio: '2560 / 1785', span: 6, alt: 'A category round: the nominated pieces and the time left to vote' },
    { src: '/projects/el-ojo/voting-inscription.webp', ratio: '2560 / 1830', span: 3, alt: 'Voting on a piece' },
    { src: '/projects/el-ojo/voting-abstain.webp', ratio: '2560 / 1723', span: 3, alt: 'Abstaining, with a short reason' },
    { src: '/projects/el-ojo/inscription-piece.webp', ratio: '2560 / 2111', span: 2, alt: 'The data sheet of a piece being judged' },
    { src: '/projects/el-ojo/inscription-list.webp', ratio: '2560 / 2780', span: 2, alt: 'Every entry in the contest at a glance' },
    { src: '/projects/el-ojo/inscription-assets.webp', ratio: '2560 / 3699', span: 2, alt: 'Uploading a campaign’s media' },
    { src: '/projects/el-ojo/content-categories.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: award categories' },
    { src: '/projects/el-ojo/content-category.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: a category' },
    { src: '/projects/el-ojo/content-inscription.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: a winning piece' },
    { src: '/projects/el-ojo/logo.svg', ratio: '900 / 600', span: 2, start: 3, fit: 'contain', alt: 'The festival’s logo, redrawn on the golden ratio' },
  ],
  everywear: [
    { src: '/projects/everywear/items-selected.webp', ratio: '2880 / 2256', span: 6, alt: 'A retailer’s catalog, with several items selected for tagging' },
    { src: '/projects/everywear/items-edit.webp', ratio: '2880 / 2256', span: 3, alt: 'Tagging items by season, style and body type' },
    { src: '/projects/everywear/item-detail.webp', ratio: '2880 / 2436', span: 3, alt: 'An item’s detail, with its tags and pictures' },
  ],
  xw2: [
    { src: '/projects/evaluation-rubrics/rubric.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'Grading on the phone: each objective with its description and minimum criterion, and the piece floating on top' },
    { src: '/projects/evaluation-rubrics/zoom.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'The piece opened full screen from the floating preview' },
    { src: '/projects/evaluation-rubrics/student.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'A student’s year: each objective across every assignment, with its trend' },
    { src: '/projects/evaluation-rubrics/commission.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'A class at a glance: every student’s grades, assignment by assignment' },
    { src: '/projects/evaluation-rubrics/gallery.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'The class gallery: everyone’s work, with grades once published' },
    { stack: Array.from({ length: 30 }, (_, k) => `/projects/evaluation-rubrics/404-${k + 1}.webp`), ratio: '1536 / 1024', size: '1536x1024', span: 2, alt: 'The 30 pictures the 404 page picks from at random' },
  ],
  kuvista: [
    { src: '/projects/kuvista/icons.svg', ratio: '970 / 536', span: 6, fit: 'contain', alt: 'KuVista’s icon system' },
    { src: '/projects/kuvista/20000.jpg', ratio: '1 / 1', size: '900x900', span: 2, alt: 'An aerial photograph at 1:20,000, the kind KuVista works on' },
  ],
  pluton: [
    { src: '/projects/pluton/screen-01.webp', ratio: '2880 / 2700', span: 6, alt: 'Dashboard: studies by status, and the most frequent tumors and markers' },
    { src: '/projects/pluton/screen-02.webp', ratio: '2880 / 2208', span: 3, alt: 'Searching studies, with filters on more than 15 data points' },
    { src: '/projects/pluton/screen-03.webp', ratio: '2880 / 2768', span: 3, alt: 'The back office' },
  ],
  poirot: [
    { src: '/projects/poirot/3-metadata.webp', ratio: '4032 / 2932', span: 6, alt: 'An activity: its metadata, its process hierarchy and its log entries' },
    { src: '/projects/poirot/1-activities.webp', ratio: '1008 / 873', size: '1008x873', span: 3, alt: 'Activities over time, filtered and grouped by duration' },
    { src: '/projects/poirot/2-item.webp', ratio: '1008 / 873', size: '1008x873', span: 3, alt: 'A log entry' },
  ],
  sikoba: [
    { src: '/projects/sikoba/balance-drawer.webp', ratio: '720 / 1280', size: '720x1280', span: 2, alt: 'Your balance with each person you trade with' },
    { src: '/projects/sikoba/credit-line-help.webp', ratio: '720 / 1280', size: '720x1280', span: 2, alt: 'Credit conversion, explained: trusted intermediaries let you trade beyond your own network' },
    { src: '/projects/sikoba/contact.webp', ratio: '720 / 1280', size: '720x1280', span: 2, alt: 'A contact, and the credit lines between you' },
    { src: '/projects/sikoba/logo.svg', ratio: '1 / 1', size: '221x269', span: 2, start: 3, fit: 'contain', alt: 'The Sikoba logo' },
  ],
  tugboat: [
    { src: '/projects/tugboat/icons.svg', ratio: '692 / 216', span: 6, fit: 'contain', alt: 'Tugboat’s icon system' },
    { src: '/projects/tugboat/stacks.webp', ratio: '1500 / 2668', span: 2, alt: 'Stacks' },
    { src: '/projects/tugboat/stack-timeline-expanded.webp', ratio: '1500 / 2668', span: 2, alt: 'A stack’s timeline' },
    { src: '/projects/tugboat/stack-stackfile.webp', ratio: '1500 / 2668', span: 2, alt: 'A stack’s stackfile' },
    { src: '/projects/tugboat/service-containers.webp', ratio: '1500 / 2668', span: 2, alt: 'A service’s containers' },
    { src: '/projects/tugboat/menu.webp', ratio: '1500 / 2668', span: 2, alt: 'The menu' },
  ],
  commit: [
    { src: '/projects/commit/screen-01.webp', ratio: '2880 / 3012', span: 3, alt: 'Scope mode: the project’s activities, organized hierarchically' },
    { src: '/projects/commit/screen-02.webp', ratio: '2880 / 2256', span: 3, alt: 'Estimation mode: each team member’s estimates and confidence' },
    { src: '/projects/commit/increments.webp', ratio: '2880 / 2016', span: 6, alt: 'Planning: work items grouped into increments, each with its hours against capacity, next to the backlog' },
    { src: '/projects/commit/tracking.webp', ratio: '1440 / 1488', size: '1440x1488', span: 3, alt: 'Tracking: accrued against estimated hours for every item, and each item’s status by discipline' },
    { src: '/projects/commit/board.webp', ratio: '1440 / 1188', size: '1440x1188', span: 3, alt: 'Board: work items by state, with one item’s accrued hours broken down by person' },
  ],
  'code-games': [
    { src: '/projects/code-games/home.webp', ratio: '2016 / 4806', span: 3, alt: 'Home: a one-page site with a galactic battle theme' },
    { src: '/projects/code-games/game.webp', ratio: '2016 / 1286', span: 3, alt: 'The arena: players see their code and their spaceship during the battle' },
    { src: '/projects/code-games/game-state.webp', ratio: '2016 / 1566', span: 3, alt: 'Game state: stats for every round of a tournament' },
    { src: '/projects/code-games/404.webp', ratio: '2016 / 1286', span: 3, alt: 'A custom 404 page, on theme' },
  ],
  avancargo: [
    { src: '/projects/avancargo/screen-01.webp', ratio: '1840 / 1342', span: 6, alt: 'Cargo offers: every offer’s status, bids, expiry and payment in one place' },
    { src: '/projects/avancargo/screen-02.webp', ratio: '1840 / 3332', span: 3, alt: 'New cargo offer: cargo, transport, route, rates and payment' },
    { src: '/projects/avancargo/screen-03.webp', ratio: '1840 / 2256', span: 3, alt: 'Travel log: every event of a shipment, and its route' },
    { src: '/projects/avancargo/screen-mobile01.webp', ratio: '510 / 910', size: '510x910', span: 2, alt: 'Driver’s view: cargo offers to apply to' },
    { src: '/projects/avancargo/screen-mobile02.webp', ratio: '510 / 910', size: '510x910', span: 2, alt: 'Driver’s view: the shipment’s route and distance' },
    { src: '/projects/avancargo/screen-mobile03.webp', ratio: '510 / 910', size: '510x910', span: 2, alt: 'Driver’s view: cargo type and special requirements' },
    { src: '/projects/avancargo/icon-grid.svg', ratio: '1 / 1', size: '480x480', span: 3, fit: 'contain', alt: 'A steering wheel icon on its 24px grid' },
    { src: '/projects/avancargo/icons.svg', ratio: '198 / 144', size: '594x432', span: 3, fit: 'contain', alt: 'The icon set: trucks, trailers, cargo, crates, grain and tankers' },
  ],
};
/** The thumbnail card shows the case's first screen (skipping logos and icon sheets). */
/** How many loose prints a small piece shows on its table; the rest go into a pile after them. */
export const LOOSE_MAX = 5;
/** The pictures a project shows at first glance: for a small piece, only the prints on its table
 *  (not what's in its pile); and of a ladder or stack, only the card on top. */
const visibleOf = (shots: Omit<Shot, 'seed'>[] | undefined, minor: boolean) =>
  (minor && shots && shots.length > LOOSE_MAX + 1 ? shots.slice(0, LOOSE_MAX) : shots ?? [])
    // A small piece's ladder shows its top badge (the last); a gallery's pile shows its first picture on top.
    .map((s) => ({ src: s.src ?? (minor ? s.stack?.[s.stack.length - 1] : s.stack?.[0]), ratio: s.ratio, fit: s.fit }));
const coverOf = (shots: Omit<Shot, 'seed'>[] | undefined, minor: boolean) =>
  visibleOf(shots, minor).map((s) => s.src).find((src) => src && !src.endsWith('.svg'));

// NFKD also turns a superscript into its plain digit: xW² → xw2.
const slug = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PROJECTS: Project[] = CASES.map(([title, tags, subtitle], i) => {
  const base = 100 * (i + 1);
  return {
    id: slug(title),
    kicker: KICKERS[slug(title)] ?? KICKER_PLACEHOLDERS[i % KICKER_PLACEHOLDERS.length],
    title,
    subtitle,
    description: DESCRIPTIONS[slug(title)] ?? PLACEHOLDER,
    role: ROLES[slug(title)] ?? DEFAULT_ROLE,
    tags,
    cover: base + 1,
    coverSrc: coverOf(GALLERIES[slug(title)], MINOR.has(slug(title))),
    minor: MINOR.has(slug(title)),
    shots: (GALLERIES[slug(title)] ?? LAYOUTS[i % LAYOUTS.length]).map((l, k) => ({ ...l, seed: base + 1 + k })),
  };
});

/** `target` is the case a card comes from: a click on it scrolls to the start of that case. */
export type Card =
  | { kind: 'photo'; seed: number; w: number; h: number; src?: string; target?: string; caption?: string }
  | { kind: 'thumb'; seed: number; src?: string; w: number; h: number; eyebrow?: string; title: string; text: string; target?: string }
  | { kind: 'text'; w: number; h: number; eyebrow?: string; title: string; text?: string; big?: boolean; target?: string };

/** Pictures and cards that never land on the start table (they stay in their galleries). */
const OFF_TABLE = new Set([
  '/projects/avancargo/screen-02.webp', '/projects/avancargo/screen-03.webp',
  '/projects/avancargo/screen-mobile02.webp', '/projects/avancargo/screen-mobile03.webp',
  '/projects/cdx/screen-01.webp', '/projects/cdx/screen-03.webp',
  '/projects/citta/financial-model.webp', '/projects/citta/expenses.webp',
  '/projects/code-games/game-state.webp', '/projects/everywear/items-edit.webp',
  '/projects/el-ojo/voting-abstain.webp', '/projects/el-ojo/inscription-piece.webp',
  '/projects/el-ojo/inscription-list.webp', '/projects/el-ojo/inscription-assets.webp',
  '/projects/equilibria/goods-round.webp', '/projects/equilibria/goods-retribution.webp',
  '/projects/instedd/aida-test.webp', '/projects/instedd/aida-variables.webp', '/projects/instedd/aida-log-detail.webp',
  '/projects/instedd/surveda-cockpit.webp', '/projects/instedd/surveda-questionnaire.webp', '/projects/instedd/surveda-modes.webp',
  '/projects/instedd/planwise-actions.webp', '/projects/instedd/planwise-scenarios-chart.webp',
  '/projects/manas-tools/proposal-1.webp', '/projects/manas-tools/proposal-2.webp',
  '/projects/manas-tools/proposal-3.webp', '/projects/manas-tools/proposal-4.webp',
  '/projects/equilibria/proposal.webp', '/projects/equilibria/accepted.webp', '/projects/equilibria/goods-setup.webp',
  '/projects/poap/claim-nfc.webp', '/projects/pluton/screen-03.webp', '/projects/poirot/2-item.webp',
  '/projects/preome/mailbox.webp', '/projects/preome/wave.webp', '/projects/preome/thinking.webp', '/projects/preome/fallen.webp',
  '/projects/evaluation-rubrics/zoom.webp',
]);
const NO_NOTE = new Set(['cdx', 'avancargo', 'cepheid', 'circus', 'citta', 'code-games', 'el-ojo-de-iberoamerica-platform',
  'equilibria', 'everywear', 'microtask-platform', 'fruits', 'gates-report', 'instedd-platform', 'kuvista',
  'manas-tech-internal-tools', 'nilda-balino', 'agendame', 'commit', 'poap', 'pluton', 'poirot', 'preome', 'sikoba', 'thinkindot',
  'tugboat', 'userman', 'whimsical-farming-kit', 'xw2']);
/** Pictures the gallery shows on a mat (so not in the pool) that still make a good card on the table. */
const EXTRA_PHOTOS = [{ id: 'fruits', src: '/projects/fruits/orange-monster.svg', r: 1 }];
const NO_CASE = new Set(['circus', 'nilda-balino', 'preome', 'sikoba', 'userman']);

/** Every real gallery picture (no SVGs or icon mats), with its aspect ratio, for the photo cards on the table. */
// Only pictures you can see on the page (nothing hidden in a pile or under a stack's top card).
const POOL = PROJECTS.flatMap((p) =>
  visibleOf(p.shots, p.minor)
    .filter((sh) => !sh.fit)
    .map(({ src, ratio }) => ({ src, ratio }))
    .filter((sh): sh is { src: string; ratio: string } => !!sh.src && !sh.src.endsWith('.svg'))
    // Not the pictures kept off the table, nor the one already on the project's case card.
    .filter((sh) => !OFF_TABLE.has(sh.src) && !(KICKERS[p.id] && !NO_CASE.has(p.id) && sh.src === p.coverSrc))
    .map(({ src, ratio }) => {
      const [a, b = 1] = ratio.split('/').map(Number);
      return { id: p.id, src, r: a / b };
    }),
).concat(EXTRA_PHOTOS);
const WITH_PICTURES = PROJECTS.filter((p) => p.coverSrc && KICKERS[p.id] && !NO_CASE.has(p.id));
const WITH_NOTES = PROJECTS.filter((p) => KICKERS[p.id] && !NO_NOTE.has(p.id));

/** Real pictures for the table (in /public/table), sized to their aspect ratio. */
const TABLE_PHOTOS: { src: string; w: number; h: number; caption?: string }[] = [
  { src: '/table/sand.jpg', w: 180, h: 240 },
  { src: '/table/essential.svg', w: 190, h: 190 },
  { src: '/table/vecindad.jpg', w: 200, h: 200 },
  { src: '/table/cmd-space.svg', w: 220, h: 170, caption: 'Consejo de abuela' },
  { src: '/table/amplio.svg', w: 190, h: 190 },
  { src: '/table/icons.svg', w: 220, h: 165 },
];

// ---------- the card makers, one per kind ----------
type Pic = (typeof POOL)[number];
/** About 200px on the long side, at the picture's own proportions (`t` picks within the range for landscapes). */
const photoCard = (x: Pic, t: number): Card => {
  const w = Math.round(x.r >= 1 ? 220 + t * 40 : 170 * Math.max(x.r, 0.6) / 0.75);
  return { kind: 'photo', seed: 0, src: x.src, w, h: Math.round(w / x.r), target: x.id };
};
const thumbCard = (p: Project): Card =>
  ({ kind: 'thumb', seed: p.cover, src: p.coverSrc, w: 190, h: 200, title: p.title, text: p.kicker, target: p.id });
const noteCard = (p: Project): Card => ({ kind: 'text', w: 200, h: 150, eyebrow: p.title, title: p.kicker, target: p.id });
const statCard = ([n, label]: [number, string]): Card => ({ kind: 'text', w: 130, h: 160, title: String(n), text: label, big: true });
/** Counted from the first studio job (2000), the first code (2009) and the first class (2006), so they keep up. */
const STATS = (): [number, string][] => {
  const y = new Date().getFullYear();
  return [[y - 2000, 'years designing'], [y - 2009, 'years coding'], [y - 2006, 'years teaching'], [PROJECTS.length, 'cases']];
};
const FUN_FACT: Card = { kind: 'text', w: 210, h: 160, eyebrow: 'Fun fact', title: 'All right angles boil at 90 degrees.', text: 'Celsius only.' };
const tableCard = (p: (typeof TABLE_PHOTOS)[number]): Card => ({ kind: 'photo', seed: 0, ...p });

/**
 * The cards on the table: placeholders first, then the real pictures, so those fall last and land on top.
 * `count` is the total; the real pictures are always included.
 */
export function makeCards(count: number, rand: () => number): Card[] {
  // Shuffled copies, drawn from in turn so the same picture or case doesn't land twice.
  const shuffled = <T,>(xs: T[]) => xs.map((x) => [rand(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const pics = shuffled(POOL);
  const cases = shuffled(WITH_PICTURES);
  const notes = shuffled(WITH_NOTES);
  // At most one card per project, whatever its kind; stats don't repeat either.
  const used = new Set<string>();
  const next = <T extends { id: string }>(xs: T[]) => {
    const x = xs.find((x) => !used.has(x.id));
    if (x) used.add(x.id);
    return x;
  };
  const stats = shuffled(STATS());
  const photo = (): Card | null => {
    const x = next(pics);
    return x ? photoCard(x, rand()) : null;
  };
  const thumb = (): Card | null => {
    const p = next(cases);
    return p ? thumbCard(p) : null;
  };
  const note = (): Card | null => {
    const p = next(notes);
    return p ? noteCard(p) : null;
  };
  const stat = (): Card | null => {
    const st = stats.shift();
    return st ? statCard(st) : null;
  };
  const cards: Card[] = [];
  const first = photo();
  if (first) cards.push(first);
  count -= TABLE_PHOTOS.length + 1; // + the fun-fact card
  for (let i = cards.length; i < count; i++) {
    const roll = rand();
    // The rolled kind first; if it has run out, any other kind that still has something new.
    const order = roll < 0.5 ? [photo, thumb, note, stat] : roll < 0.8 ? [thumb, photo, note, stat] : roll < 0.94 ? [note, photo, thumb, stat] : [stat, photo, thumb, note];
    let card: Card | null = null;
    for (const make of order) if ((card = make())) break;
    if (!card) break;
    cards.push(card);
  }
  // Real text cards, then the real pictures: the last to fall, so they land on top.
  cards.push(FUN_FACT);
  for (const p of TABLE_PHOTOS) cards.push(tableCard(p));
  return cards;
}
