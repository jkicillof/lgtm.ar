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
  tags: Skill[];
  cover: number; // seed of the placeholder cover picture
  /** A real cover picture, used on the table's thumbnail cards. */
  coverSrc?: string;
  shots: Shot[];
}

const CASES: [title: string, tags: Skill[], subtitle?: string][] = [
  ['Agendame', ['Logo']],
  ['Avancargo', ['UI', 'Icons']],
  ['CDx', ['Illustration', 'Icons', 'UI', 'Front-end development', 'Logo', 'Data visualization']],
  ['Cepheid', ['UI', 'Icons', 'Front-end development', 'Data visualization']],
  ['Circus', ['Illustration']],
  ['Code games', ['UI', 'Illustration']],
  ['Commit', ['UI']],
  ['El Ojo de Iberoamérica platform', ['UI', 'Front-end development']],
  ['Equilibria', ['UI', 'Illustration']],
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
  ['xW²', ['UI', 'Data visualization', 'Front-end development']],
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
  fruits: 'Game characters',
  poap: 'Proof of attendance',
  circus: 'Digital painting',
  'nilda-balino': 'Poetry book cover',
  cepheid: 'Diagnostics visualization',
  cdx: 'Connected diagnostics',
  avancargo: 'Connecting trucks with cargo',
  'code-games': 'Real-time programming game',
  commit: 'Risk-aware project management',
  xw: 'Evaluation rubrics',
  kuvista: 'Digital photogrammetry',
  pluton: 'Ordering cancer tests',
  poirot: 'Log analysis',
  sikoba: 'Credit without money',
  tugboat: 'Docker on the go',
  'el-ojo-de-iberoamerica-platform': 'Advertising awards platform',
  everywear: 'Fashion e-commerce styling',
};

/** Real descriptions, by case id (the slug of its title, e.g. 'instedd-platform'). Cases not listed show the placeholder. */
const DESCRIPTIONS: Record<string, string> = {
  fruits: 'Character design for a mobile game: a small cast of creatures built from flat, simple shapes.',
  poap: '<a href="https://poap.xyz/" target="_blank" rel="noopener">POAP</a>, the Proof of Attendance Protocol, turns being there into a badge: each event mints its own as a digital collectible on the blockchain, attendees claim it with a secret word, and keep it in their badge collection. I worked on the app’s screens and drew a set of city illustrations for it.',
  circus: 'A small circus of characters I painted to try digital painting, after years of working in watercolour and acrylic.',
  'nilda-balino': 'An illustration I painted digitally for the cover of a poetry book by Nilda Baliño.',
  cepheid:
    'Together with InSTEDD, we built RemoteXpert: a platform that gathers the results of Cepheid’s GeneXpert diagnostic machines around the world and turns them into dashboards for each audience. Doctors follow disease trends, engineers keep the machines running and trainers spot human error, each seeing only what they’re allowed to. It started as a tuberculosis pilot in South Africa and India and grew to more than 2.5 million tests.',
  cdx:
    'CDx (Connected Diagnostics), an initiative by InSTEDD and FIND, connects diagnostic devices so their results reach the people who need them: patients are notified sooner, by SMS where there’s no internet, and health systems can spot outbreaks earlier. Besides the platform’s interface, identity, icons and illustrations, we ran pilots in tuberculosis labs in Vietnam, Peru and India, and I spent ten days in Geneva with the FIND team writing user stories and storyboards.',
  'el-ojo-de-iberoamerica-platform':
    'El Ojo de Iberoamérica is one of the biggest advertising creativity awards in Latin America: more than 3,200 pieces from 500 agencies in 25 countries, judged by 300 industry professionals. We’ve built its platform since 2005, from a Flash app on a DVD to the web. In 2021 we redesigned and rebuilt it from scratch as three apps in a little over three months: one for agencies to register their pieces and upload their media, one for judges to watch, vote or abstain, and one for press and public to browse the winners. I also redrew the festival’s logo on the golden ratio.',
  everywear:
    'Everywear is “technology that thinks like a fashion editor”: shoppers list what’s already in their closet, and the platform builds outfits for work, dinner or an evening out by combining their own clothes with pieces from a retailer’s catalog. We designed and built the tools behind it, like the one retailers use to tag their catalog by season, style and body type. About 120,000 women have used it, and shoppers who did converted up to five times more and spent three times as much per order.',
  pluton:
    'Pluton is Biomakers’ web and mobile platform for physicians to request molecular tests for their cancer patients. We took it over from a previous vendor in mid-2020, fixed the interface on desktop and mobile, moved the backend from PHP to Python and had it in production in under three months. I designed the dashboard of studies by status, tumor and marker, a search with filters on more than 15 data points, and the back office.',
  poirot:
    'Poirot is an open-source set of tools for collecting and analysing logs, built for InSTEDD. Log entries are grouped into activities, like everything a web request triggered, and Poirot follows them across threads, processes and even applications. I designed its logo and interface, from the activity timeline to the detail view that draws each activity’s process hierarchy next to its log entries.',
  sikoba:
    'Sikoba is an IOU platform: people in a community grant each other credit lines and settle up months later, so local trade keeps going even when cash is short. The challenge was to turn a trust-based economic model into an app anyone could use. Stores sign up by printing a poster with a QR code, and when two people have no credit line between them, the app finds a path through people they both trust. I designed the app and drew the illustrations that explain how it works. The first version shipped in three months, a day early.',
  tugboat:
    'Tugboat was the first iPhone app for managing Docker Cloud, built because our own engineers wanted to watch their deployments from one screen, on the move. It talks straight to Docker Cloud’s API: switch between accounts with a tap, start or stop whole stacks, and follow service logs in real time. I designed the app, its logo and a simple icon set for getting around. Shortly after it reached the App Store, Docker Cloud shut down, and our little Tugboat was left to drift.',
  kuvista:
    'KuVista is a digital photogrammetric plotter we built for Aeromapa, an Argentine aerial mapping company: desktop software to turn stereo aerial photographs into 3D data, terrain models, contours and orthophotos. It handles huge images as fluidly as an analytical plotter, with nothing more than a mouse (the wheel moves in Z), a keyboard and a single monitor. I designed its icon system, a dense set of tools that had to stay legible at a glance.',
  xw:
    'An internal app I developed for the Wolkowicz chair, where I teach Graphic Design 2 at the University of Buenos Aires, to normalize how we evaluate students using analytic, generic and longitudinal rubrics. I also played around a little with generative AI to give its 404 page a random picture on every visit. It’s also the subject of my thesis for a specialization in university teaching (<a href="https://drive.google.com/file/d/1vfd5hPMIl5k3_hYaV8SrIQR_gjDMaYvA/view" target="_blank" rel="noopener">in Spanish</a>).',
  commit:
    'Projects rarely fail to ship; they ship late, over budget and with less than promised, and nobody ends up happy. Commit is an internal tool at Manas that, instead of just tracking where the time went, watches the risk around every commitment and warns you before a deviation happens, not after. Scope mode organizes a project’s activities hierarchically, and in estimation mode each team member gives their own estimate and how confident they are in it, without being biased by the rest.',
  'code-games':
    'Code Games is a real-time programming game: you code the behaviour of a spaceship and battle other players, changing your strategy while the match is on. It’s built on Ruby to keep the entry barrier low for people new to programming. The look is a galactic battle that nods to Star Wars and 80s arcades like Galaga and Space Invaders, down to a custom 404. Its tournaments had more than 100 players at once, and it’s still used to teach the basics of coding.',
  avancargo:
    'Avancargo connects trucks with cargo across Latin America: shippers post what they need moved, and carriers, from big fleets to independent truckers, bid on it directly, without middlemen. We designed and built the whole platform from scratch, a web app for shippers and a mobile app for drivers, with a working version in under two and a half months. Today it has more than 20,000 trucks and 5,000 companies on board.',
};
/** Real galleries and covers, by case id. Cases not listed show placeholder art. */
const GALLERIES: Record<string, Omit<Shot, 'seed'>[]> = {
  fruits: [
    { src: '/projects/fruits/sea-monster.svg', ratio: '1 / 1', span: 4, start: 2, alt: 'A green sea monster with a worried face' },
    { src: '/projects/fruits/cast.svg', ratio: '483.52 / 123.87', span: 4, start: 2, alt: 'The whole cast: a purple bug, a lobster, an orange monster, a slug and the sea monster' },
  ],
  poap: [
    { src: '/projects/poap/collection.webp', ratio: '360 / 640', size: '360x640', span: 2, alt: 'My collection: every badge you’ve claimed, by year' },
    { src: '/projects/poap/badge.webp', ratio: '360 / 638', size: '360x638', span: 2, alt: 'A badge: the event, where and when, and who else was there' },
    { src: '/projects/poap/claim.webp', ratio: '360 / 640', size: '360x640', span: 2, alt: 'Claiming a badge with the event’s secret word' },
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
    { src: '/projects/cdx/illustration.svg', ratio: '347 / 110', size: '347x84', span: 6, fit: 'contain', alt: 'Illustration: from lab devices to the cloud to health workers' },
    { src: '/projects/cdx/logo.svg', ratio: '1 / 1', size: '474x229', span: 2, fit: 'contain', alt: 'The CDx logo' },
    { src: '/projects/cdx/icons.svg', ratio: '1 / 1', size: '448x427', span: 2, fit: 'contain', alt: 'The icon system: 2px weight on a 72px grid' },
    { src: '/projects/cdx/icon-grid.svg', ratio: '1 / 1', size: '289x289', span: 2, fit: 'contain', alt: 'An icon on its keyline grid' },
    { src: '/projects/cdx/screen-02.webp', ratio: '1272 / 1130', span: 3, alt: 'Device models edition: manufacturers update and define device models' },
    { src: '/projects/cdx/screen-04.webp', ratio: '1272 / 1240', span: 3, alt: 'Sites hierarchy map view: health centres and hospitals by location' },
    { src: '/projects/cdx/screen-01.webp', ratio: '1272 / 2700', span: 3, alt: 'Selected context status: finding a hospital or healthcare provider by location' },
    { src: '/projects/cdx/screen-03.webp', ratio: '1272 / 1686', span: 3, alt: 'Bug fixing manifests: a detailed log of how device data is handled' },
  ],
  'el-ojo-de-iberoamerica-platform': [
    { src: '/projects/el-ojo/inscription-piece.webp', ratio: '2560 / 2111', span: 6, alt: 'The data sheet of a piece being judged' },
    { src: '/projects/el-ojo/logo.svg', ratio: '900 / 600', span: 3, fit: 'contain', alt: 'The festival’s logo, redrawn on the golden ratio' },
    { src: '/projects/el-ojo/voting-category.webp', ratio: '2560 / 1785', span: 3, alt: 'A category round: the nominated pieces and the time left to vote' },
    { src: '/projects/el-ojo/voting-inscription.webp', ratio: '2560 / 1830', span: 3, alt: 'Voting on a piece' },
    { src: '/projects/el-ojo/voting-abstain.webp', ratio: '2560 / 1723', span: 3, alt: 'Abstaining, with a short reason' },
    { src: '/projects/el-ojo/inscription-list.webp', ratio: '2560 / 2780', span: 3, alt: 'Every entry in the contest at a glance' },
    { src: '/projects/el-ojo/inscription-assets.webp', ratio: '2560 / 3699', span: 3, alt: 'Uploading a campaign’s media' },
    { src: '/projects/el-ojo/content-categories.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: award categories' },
    { src: '/projects/el-ojo/content-category.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: a category' },
    { src: '/projects/el-ojo/content-inscription.webp', ratio: '562 / 999', size: '562x999', span: 2, alt: 'Content app: a winning piece' },
  ],
  everywear: [
    { src: '/projects/everywear/items-selected.webp', ratio: '2880 / 2256', span: 6, alt: 'A retailer’s catalog, with several items selected for tagging' },
    { src: '/projects/everywear/items-edit.webp', ratio: '2880 / 2256', span: 3, alt: 'Tagging items by season, style and body type' },
    { src: '/projects/everywear/item-detail.webp', ratio: '2880 / 2436', span: 3, alt: 'An item’s detail, with its tags and pictures' },
  ],
  xw: [
    { src: '/projects/evaluation-rubrics/rubric.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'Grading on the phone: each objective with its description and minimum criterion, and the piece floating on top' },
    { src: '/projects/evaluation-rubrics/zoom.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'The piece opened full screen from the floating preview' },
    { src: '/projects/evaluation-rubrics/student.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'A student’s year: each objective across every assignment, with its trend' },
    { src: '/projects/evaluation-rubrics/commission.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'A class at a glance: every student’s grades, assignment by assignment' },
    { src: '/projects/evaluation-rubrics/gallery.webp', ratio: '752 / 1336', size: '752x1336', span: 2, alt: 'The class gallery: everyone’s work, with grades once published' },
    { stack: Array.from({ length: 30 }, (_, k) => `/projects/evaluation-rubrics/404-${k + 1}.webp`), ratio: '1536 / 1024', size: '1536x1024', span: 2, alt: 'The 30 pictures the 404 page picks from at random' },
  ],
  kuvista: [
    { src: '/projects/kuvista/icons.svg', ratio: '970 / 536', span: 6, fit: 'contain', alt: 'KuVista’s icon system' },
    { src: '/projects/kuvista/80000.jpg', ratio: '1 / 1', size: '900x900', span: 2, alt: 'Aerial photograph at 1:80,000' },
    { src: '/projects/kuvista/20000.jpg', ratio: '1 / 1', size: '900x900', span: 2, alt: 'The same area at 1:20,000' },
    { src: '/projects/kuvista/8500.jpg', ratio: '1 / 1', size: '900x900', span: 2, alt: 'And at 1:8,500' },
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
  ],
  tugboat: [
    { src: '/projects/tugboat/icons.svg', ratio: '692 / 216', span: 6, fit: 'contain', alt: 'Tugboat’s icon system' },
    { src: '/projects/tugboat/stacks.webp', ratio: '1500 / 2668', span: 2, alt: 'Stacks' },
    { src: '/projects/tugboat/stack-timeline-expanded.webp', ratio: '1500 / 2668', span: 2, alt: 'A stack’s timeline' },
    { src: '/projects/tugboat/stack-stackfile.webp', ratio: '1500 / 2668', span: 2, alt: 'A stack’s stackfile' },
    { src: '/projects/tugboat/service-containers.webp', ratio: '1500 / 2668', span: 2, alt: 'A service’s containers' },
    { src: '/projects/tugboat/accounts.webp', ratio: '1500 / 2668', span: 2, alt: 'Switching between Docker Cloud accounts' },
    { src: '/projects/tugboat/menu.webp', ratio: '1500 / 2668', span: 2, alt: 'The menu' },
  ],
  commit: [
    { src: '/projects/commit/screen-01.webp', ratio: '2880 / 3012', span: 3, alt: 'Scope mode: the project’s activities, organized hierarchically' },
    { src: '/projects/commit/screen-02.webp', ratio: '2880 / 2256', span: 3, alt: 'Estimation mode: each team member’s estimates and confidence' },
    { src: '/projects/commit/increments.webp', ratio: '2880 / 2016', span: 6, alt: 'Planning: work items grouped into increments, each with its hours against capacity, next to the backlog' },
    { src: '/projects/commit/board.webp', ratio: '1440 / 1188', size: '1440x1188', span: 3, alt: 'Board: work items by state, with one item’s accrued hours broken down by person' },
    { src: '/projects/commit/tracking.webp', ratio: '1440 / 1488', size: '1440x1488', span: 3, alt: 'Tracking: accrued against estimated hours for every item, and each item’s status by discipline' },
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
  ],
};
/** The thumbnail card shows the case's first screen (skipping logos and icon sheets). */
const coverOf = (shots: Omit<Shot, 'seed'>[] | undefined) =>
  shots?.map((s) => s.src ?? s.stack?.[0]).find((src) => src && !src.endsWith('.svg'));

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
    coverSrc: coverOf(GALLERIES[slug(title)]),
    shots: (GALLERIES[slug(title)] ?? LAYOUTS[i % LAYOUTS.length]).map((l, k) => ({ ...l, seed: base + 1 + k })),
  };
});

export type Card =
  | { kind: 'photo'; seed: number; w: number; h: number; src?: string }
  | { kind: 'thumb'; seed: number; src?: string; w: number; h: number; eyebrow: string; title: string; text: string }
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
  { src: '/table/cmd-space.jpg', w: 220, h: 170 },
  { src: '/table/amplio.svg', w: 190, h: 190 },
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
      cards.push({ kind: 'thumb', seed: p.cover, src: p.coverSrc, w: Math.max(w, 180), h: Math.max(h, 210), eyebrow: p.tags.slice(0, 2).join(' · '), title: p.title, text: pick(LINES) });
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
