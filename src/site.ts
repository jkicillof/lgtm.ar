// The full site: the card table intro, the projects, the section index and the contact footer.
import { art, rng } from './art';
import { LOOSE_MAX, makeCards, PROJECTS, SKILLS, type Project, type Shot, type Skill } from './content';
import { introHtml, initIntro } from './intro';
import { Table } from './table';
import { initLift } from './lift';
import { initZoom } from './zoom';
import { cardHtml, contactHtml, initClock, initShare, projectHtml, ratio, stackHtml, tagsHtml, zoomAttrs, zoomButton } from './parts';
import MENU_ICON from './icons/menu-open.svg?raw';
import CLOSE_ICON from './icons/close.svg?raw';
import DOWN_ICON from './icons/arrow-down.svg?raw';


const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = document.getElementById('app')!;

// ---------- markup ----------


// The main cases, with the smaller pieces gathered two or three at a time into short stretches
// of table spread evenly between them.
const MAJORS = PROJECTS.filter((p) => !p.minor);
const MINORS = PROJECTS.filter((p) => p.minor);
type Block = { major: Project } | { minors: Project[] };
const BLOCKS: Block[] = [];
{
  const bands = Math.max(1, Math.round(MINORS.length / 2.5));
  const groups = Array.from({ length: bands }, (_, b) =>
    MINORS.slice(Math.round((b * MINORS.length) / bands), Math.round(((b + 1) * MINORS.length) / bands)));
  const after = groups.map((_, b) => Math.round(((b + 1) * MAJORS.length) / (bands + 1)));
  MAJORS.forEach((p, j) => {
    BLOCKS.push({ major: p });
    groups.forEach((g, b) => { if (after[b] === j + 1 && g.length) BLOCKS.push({ minors: g }); });
  });
}
const ORDER: Project[] = BLOCKS.flatMap((b) => ('major' in b ? [b.major] : b.minors));
let majorN = 0;
const tocItem = (p: Project) => p.minor
  ? `<li class="minor"><a href="#${p.id}"><span class="n">·</span>${p.title}</a></li>`
  : `<li><a href="#${p.id}"><span class="n">${String(++majorN).padStart(2, '0')}</span>${p.title}</a></li>`;



/** A smaller piece: its pictures as loose prints scattered on the table, and its text beside them. */
function looseHtml(p: Project) {
  const shown = p.shots.length > LOOSE_MAX + 1 ? p.shots.slice(0, LOOSE_MAX) : p.shots;
  const rest = p.shots.slice(shown.length);
  const tilt = () => ((Math.random() * 2 - 1) * 9).toFixed(1);
  const drop = () => '0';
  const print = (s: Shot) => {
    const r = ratio(s.ratio);
    // Wider in the gallery, bigger on the table; a project with a single picture shows it larger.
    const size = (0.85 + (s.span / 6) * 0.35) * (p.shots.length === 1 ? 1.6 : 1);
    return `<div class="shot print" ${zoomAttrs(p, s)}
      style="--r:${tilt()}deg; --y:${drop()}rem; --k:${size.toFixed(2)}; --ratio:${r.toFixed(4)}; aspect-ratio:${s.ratio}">
      ${s.stack
        // A ladder shows one card on the table, its top badge (the most worked one); the zoom still browses it all.
        ? `<figure><img src="${s.stack[s.stack.length - 1]}" alt="${s.alt ?? ''}" loading="lazy" /></figure>`
        : `<figure${s.fit ? ` class="fit-${s.fit}"` : ''}><img src="${s.src ?? art(s.seed, 600, Math.round(600 / r))}" alt="${s.alt ?? ''}" loading="lazy" /></figure>`}
      ${zoomButton(s.alt ?? '')}
    </div>`;
  };
  // The rest of the pictures, as one pile: it opens at its first picture and browses them all.
  const pile = rest.length
    ? `<div class="shot print pile" data-zoom
        data-zoom-gallery="${p.id}" data-zoom-title="${p.title}" data-zoom-size="${rest[0].size ?? rest[0].ratio.replace(/\s*\/\s*/, 'x')}"${rest[0].size ? ' data-zoom-px' : ''}
        data-zoom-stack="${rest.flatMap((s) => s.stack ?? (s.src ? [s.src] : [])).join(' ')}"
        style="--r:${tilt()}deg; --y:${drop()}rem; --k:1; --ratio:${ratio(rest[0].ratio).toFixed(4)}; aspect-ratio:${rest[0].ratio}">
        ${stackHtml(rest.flatMap((s) => s.stack ?? (s.src ? [s.src] : [])), rest[0].seed)}
        <span class="pile-count">+${rest.flatMap((s) => s.stack ?? (s.src ? [s.src] : [])).length}</span>
        ${zoomButton(`${rest.length} more pictures`)}
      </div>`
    : '';
  return `
    <section class="loose" id="${p.id}" aria-labelledby="${p.id}-title">
      <div class="loose-table">${shown.map(print).join('')}${pile}</div>
      <div class="loose-text">
        <p class="index">${p.kicker}</p>
        <h3 id="${p.id}-title">${p.title}</h3>
        ${p.subtitle ? `<p class="subtitle">${p.subtitle}</p>` : ''}
        ${tagsHtml(p)}
      </div>
    </section>`;
}

app.innerHTML = `
  <div class="progress" aria-hidden="true"><i></i></div>
  <nav class="toc" aria-label="Sections">
    <button class="toc-btn" type="button" aria-expanded="false" aria-controls="toc-panel" aria-label="Sections">
      <span class="i-menu">${MENU_ICON}</span><span class="i-close">${CLOSE_ICON}</span>
    </button>
    <div class="toc-panel" id="toc-panel"><ol class="toc-list">
      <li><a href="#intro"><span class="n">00</span>Intro</a></li>
      ${ORDER.map(tocItem).join('')}
      <li><a href="#contact"><span class="n">${String(MAJORS.length + 1).padStart(2, '0')}</span>Contact</a></li>
    </ol></div>
  </nav>
  <div class="filter" role="status" aria-live="polite" hidden>
    <span class="filter-name"></span>
    <button class="filter-clear" type="button" aria-label="Show all cases">${CLOSE_ICON}</button>
  </div>
  <main>
  <section class="hero" id="intro" aria-label="Intro">
    <div class="stage">
      ${introHtml(`
          <p>I’m Jonathan Kicillof, a design engineer based in Buenos Aires: I design interfaces and build them. I work mostly on interaction design, front-end, data visualization, icons and illustration. I build mostly with React and TypeScript, and I’ve loved working with Svelte. I use AI along the way, to prototype, code and generate images. I enjoy finding elegant solutions to complex problems, usually in flip-flops.</p>
          <p>Most of the work below I did at <a href="https://manas.tech" target="_blank" rel="noopener">Manas.Tech</a>, as art director.</p>
          <p>I’ve also been teaching design at university since 2006, which keeps me explaining my decisions out loud and learning from people who see things differently.</p>
        `)}
      <div class="cards" aria-hidden="true"></div>
      <a class="hint" href="#work" aria-label="Scroll to the work"><span>Scroll</span>${DOWN_ICON}</a>
    </div>
  </section>

  ${BLOCKS.map((b) => 'minors' in b ? `<div class="loose-band">${b.minors.map(looseHtml).join('')}</div>` : b.major).map((p) => typeof p === 'string' ? p : projectHtml(p)).join('')}
  </main>

  ${contactHtml()}
`;


const hero = app.querySelector<HTMLElement>('.hero')!;
const bar = app.querySelector<HTMLElement>('.progress i')!;
const stage = app.querySelector<HTMLElement>('.stage')!;
const layer = app.querySelector<HTMLElement>('.cards')!;
// The scroll hint takes you down to the next thing showing, sweeping the cards away on the way: the first
// piece of work, or the first one a tag filter left (or, if nothing follows, the contact).
app.querySelector<HTMLElement>('.hint')!.addEventListener('click', (e) => {
  e.preventDefault();
  let next = hero.nextElementSibling as HTMLElement | null;
  while (next && next.hidden) next = next.nextElementSibling as HTMLElement | null;
  (next ?? app.querySelector<HTMLElement>('#contact'))?.scrollIntoView({ behavior: 'smooth' });
});
const rand = rng(Date.now() % 100000);
const small = innerWidth < 760;
const unit = Math.min(1.15, Math.max(0.6, innerWidth / 1440));
const cards = makeCards(small ? 9 : 16, rand);
const els = cards.map((c) => {
  const el = document.createElement('div');
  el.className = `card ${c.kind}${c.kind === 'text' && c.big ? ' big' : ''}`;
  el.innerHTML = cardHtml(c);
  if (c.target) el.dataset.target = c.target;
  layer.appendChild(el);
  // Cards with text don't shrink as far as the pictures on a phone: the text needs the room.
  const k = c.kind === 'photo' ? unit : Math.max(unit, 0.75);
  return { el, w: Math.round(c.w * k), h: Math.round(c.h * k) };
});
// Lay the intro out first, so the cards know where its text really sits when they pick where to land.
initIntro(stage);
const table = new Table(stage, els, rand, calm);
// A clicked card is lifted off the table, with a way to the start of the case it comes from.
initLift(
  table,
  (id) => PROJECTS.find((p) => p.id === id)?.title,
  (id) => {
    const sec = document.getElementById(id);
    if (sec?.hidden) setFilter(null);
    sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
);

// Scroll progress through the intro: 0 at the top, 1 when the cards are all off the table.
function heroProgress() {
  const span = hero.offsetHeight - innerHeight;
  return span > 0 ? Math.min(1, Math.max(0, scrollY / span)) : 0;
}

let lastP = -1;
function frame(now: number) {
  const p = heroProgress();
  table.setProgress(p);
  // Past the intro the table is off-screen, so it stops animating, but only after drawing the
  // fully swept frame (a fast scroll can jump straight past 1).
  if (p < 1 || lastP < 1) table.update(now);
  lastP = p;
  stage.style.setProperty('--p', p.toFixed(3));
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`;
  // On phones the visible area can sit lower than the layout's top while the toolbars come back;
  // the progress bar and the menu icon follow it, together.
  const vv = visualViewport;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--vv-top', `${Math.max(0, vv?.offsetTop ?? 0).toFixed(1)}px`);
  // And how much of the layout's bottom is hidden behind a toolbar, for the zoom's bar.
  rootStyle.setProperty('--vv-bottom', `${vv ? Math.max(0, innerHeight - vv.offsetTop - vv.height).toFixed(1) : 0}px`);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- the scroll hint gets cheekier ----------
// Someone lingering on the intro may not know there's more below. After a while at the top the hint
// says so plainly; someone busy moving the cards gets it sooner, and then a little louder each time.
// The first real scroll (remembered for the visit, so a new visit starts again) ends it, and puts the
// plain "Scroll" back.
const HINT_LINES = ['The work is down here', 'Nice throw. The work is below, though', 'OK, you’ve won the table. Scroll?'];
const HINT_PLAY = [8, 16, 26]; // seconds of moving cards before each line
const HINT_IDLE = 15; // or, for the first (plain) line only, seconds at the top whatever they're doing
const hintEl = app.querySelector<HTMLElement>('.hint')!;
const hintText = hintEl.querySelector('span')!;
let scrolled = sessionStorage.getItem('scrolled') === '1' || location.hash.length > 1;
if (!scrolled) {
  let played = 0, waited = 0, step = 0, lastPlay = -Infinity;
  table.onPlay = () => (lastPlay = performance.now());
  const timer = setInterval(() => {
    if (scrolled || heroProgress() > 0.15) { // past where the hint has faded out (its opacity is 1 − 8p)
      scrolled = true;
      sessionStorage.setItem('scrolled', '1');
      clearInterval(timer);
      // Back at the top later, it's the plain hint again (it has faded out by now, so the swap isn't seen).
      hintText.textContent = 'Scroll';
      hintEl.classList.remove('is-bump');
      return;
    }
    if (document.hidden) return; // only time with the page in view counts
    waited++;
    // Play counts only while cards are moving (one moved in the last two seconds).
    if (performance.now() - lastPlay <= 2000) played++;
    const due = step < HINT_LINES.length && (played >= HINT_PLAY[step] || (step === 0 && waited >= HINT_IDLE));
    if (due) {
      hintText.textContent = HINT_LINES[step++];
      hintEl.classList.remove('is-bump');
      void hintEl.offsetWidth; // restart the bump
      hintEl.classList.add('is-bump');
    }
  }, 1000);
}

// ---------- project titles slide in as their section arrives ----------
// Only once: on the way out they don't fade, they just scroll away as the next section's title takes over.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }),
  { rootMargin: '-35% 0px -35% 0px' },
);
app.querySelectorAll('.project, .loose').forEach((s) => io.observe(s));

initClock(app);

// ---------- section index (top left): hover on desktop, tap or keyboard elsewhere ----------
const toc = app.querySelector<HTMLElement>('.toc')!;
const tocBtn = toc.querySelector<HTMLButtonElement>('.toc-btn')!;
const tocLinks = [...toc.querySelectorAll<HTMLAnchorElement>('.toc-list a')];
const tocTargets = tocLinks.map((a) => document.getElementById(a.hash.slice(1))!);
const setTocOpen = (open: boolean) => {
  toc.classList.toggle('is-open', open);
  tocBtn.setAttribute('aria-expanded', String(open));
  tocBtn.setAttribute('aria-label', open ? 'Close sections' : 'Sections');
};
tocBtn.addEventListener('click', () => setTocOpen(!toc.classList.contains('is-open')));
tocLinks.forEach((a) => a.addEventListener('click', () => { setTocOpen(false); tocBtn.blur(); }));
document.addEventListener('click', (e) => { if (!toc.contains(e.target as Node)) setTocOpen(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setTocOpen(false); });
// Scrolling the page or resizing the window closes it too (the list's own scrolling doesn't reach the window).
addEventListener('scroll', () => setTocOpen(false), { passive: true });
addEventListener('resize', () => setTocOpen(false));

// Keep the current item in view inside the index: if it's above or below the list's visible part,
// scroll the list (only the list, never the page) to centre it.
const tocList = toc.querySelector<HTMLElement>('.toc-list')!;
// A hairline over the list once it's scrolled, where items slip under the panel's top band.
tocList.addEventListener('scroll', () => tocList.classList.toggle('is-scrolled', tocList.scrollTop > 0), { passive: true });
function revealInList(link: HTMLElement) {
  const top = link.offsetTop, bottom = top + link.offsetHeight;
  const { scrollTop, clientHeight } = tocList;
  if (top >= scrollTop && bottom <= scrollTop + clientHeight) return;
  tocList.scrollTop = top - (clientHeight - link.offsetHeight) / 2;
}

// The current section is the last one whose top has passed 40% of the viewport.
let tocActive = -1;
function markActiveSection() {
  const line = innerHeight * 0.4;
  let k = 0;
  tocTargets.forEach((t, i) => { if (!t.hidden && t.getBoundingClientRect().top <= line) k = i; });
  if (k === tocActive) return;
  tocLinks[tocActive]?.removeAttribute('aria-current');
  tocLinks[k].setAttribute('aria-current', 'true');
  tocActive = k;
  revealInList(tocLinks[k]);
}
initShare(app);

// ---------- filtering by skill: a case's tag shows only the cases that share it ----------
// The cases (and their menu items) without it hide, and so does a stretch of smaller pieces left empty.
// A pill beside the menu icon names the skill; its × shows everything again. The case you were
// reading stays where it was on screen. The skill goes in the address too (?tag=…), to share.
const filterPill = app.querySelector<HTMLElement>('.filter')!;
const filterName = filterPill.querySelector<HTMLElement>('.filter-name')!;
const tagBtns = [...app.querySelectorAll<HTMLButtonElement>('button.tag')];
let filter: Skill | null = null;
function setFilter(skill: Skill | null, anchor?: HTMLElement) {
  if (skill === filter) return;
  // What to hold still: the given case, or else the one the menu marks as current.
  const keep = anchor ?? tocTargets[tocActive];
  const before = keep?.getBoundingClientRect().top ?? 0;
  filter = skill;
  PROJECTS.forEach((p) => {
    const hide = !!skill && !p.tags.includes(skill);
    document.getElementById(p.id)!.hidden = hide;
    toc.querySelector<HTMLElement>(`a[href="#${p.id}"]`)!.parentElement!.hidden = hide;
  });
  app.querySelectorAll<HTMLElement>('.loose-band').forEach((b) => {
    b.hidden = [...b.children].every((c) => (c as HTMLElement).hidden);
  });
  tagBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.skill === skill)));
  filterPill.hidden = !skill;
  filterName.textContent = skill ?? '';
  const url = new URL(location.href);
  if (skill) url.searchParams.set('tag', skill); else url.searchParams.delete('tag');
  history.replaceState(history.state, '', url);
  if (keep && !keep.hidden) scrollBy({ top: keep.getBoundingClientRect().top - before, behavior: 'instant' });
  tocActive = -1;
  markActiveSection();
}
tagBtns.forEach((b) => b.addEventListener('click', () => {
  const skill = b.dataset.skill as Skill;
  setFilter(skill === filter ? null : skill, b.closest<HTMLElement>('section')!);
}));
filterPill.querySelector('.filter-clear')!.addEventListener('click', () => setFilter(null));
{
  const asked = new URLSearchParams(location.search).get('tag');
  const skill = SKILLS.find((s) => s === asked);
  if (skill) {
    setFilter(skill);
    // Arriving from a case's own page: the case it came from, once the filter has settled the layout.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }
}

addEventListener('scroll', markActiveSection, { passive: true });
addEventListener('resize', markActiveSection);
markActiveSection();

// ---------- gallery pictures unmask as they scroll in ----------
const reveal = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-shown');
    reveal.unobserve(e.target);
  }),
  { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
);
// The grid cell is observed, not the figure: a fully masked figure never counts as intersecting.
app.querySelectorAll('.gallery .shot, .loose .shot').forEach((f) => reveal.observe(f));

// ---------- smaller pieces: prints dropped at random on their stretch of table ----------
// Each print tries a handful of random spots and keeps the one that covers the others least,
// so they overlap a little, like cards tossed down, without hiding each other.
function scatter(table: HTMLElement) {
  const prints = [...table.querySelectorAll<HTMLElement>('.print')];
  // Each print's footprint once tilted (it turns about its centre), so no corner pokes past the table
  // onto the text beside it: x and y are how far that footprint reaches past the print's own box.
  const sizes = prints.map((el) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const a = Math.abs(parseFloat(el.style.getPropertyValue('--r')) || 0) * Math.PI / 180;
    const W = w * Math.cos(a) + h * Math.sin(a), H = w * Math.sin(a) + h * Math.cos(a);
    return { w: W, h: H, x: (W - w) / 2, y: (H - h) / 2 };
  });
  if (!sizes.length || !prints[0].offsetWidth) return;
  const area = sizes.reduce((a, s) => a + s.w * s.h, 0);
  // A tight cluster: about as wide as it is tall, no wider than its share of the band.
  const band = table.closest<HTMLElement>('.loose-band');
  const n = band?.querySelectorAll('.loose').length ?? 1;
  const cs = band ? getComputedStyle(band) : null;
  const inner = band ? band.clientWidth - parseFloat(cs!.paddingLeft) - parseFloat(cs!.paddingRight) : innerWidth;
  const share = innerWidth < 760 ? inner : inner / n - 64;
  const widest = Math.max(...sizes.map((s) => s.w));
  // On a phone the prints spread across the whole width instead.
  const W = Math.max(widest, innerWidth < 760 ? share : Math.min(share, Math.max(widest * 1.15, Math.sqrt(area * 2.8))));
  table.style.width = `${Math.round(W)}px`;
  // Short: little more than the tallest print, and tight enough that the prints overlap a bit.
  const H = Math.max(Math.max(...sizes.map((s) => s.h)) * 1.15, (area * 1.7) / W);
  table.style.height = `${Math.round(H)}px`;
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const overlap = (a: typeof placed[0], b: typeof placed[0]) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  prints.forEach((el, i) => {
    const { w, h } = sizes[i];
    let best = { x: 0, y: 0, w, h }, score = Infinity;
    for (let t = 0; t < 60; t++) {
      const c = { x: Math.random() * Math.max(0, W - w), y: Math.random() * Math.max(0, H - h), w, h };
      const sc = placed.reduce((a, p) => a + overlap(c, p), 0);
      if (sc < score) { score = sc; best = c; }
      if (sc === 0) break;
    }
    placed.push(best);
    el.style.left = `${Math.round(best.x + sizes[i].x)}px`;
    el.style.top = `${Math.round(best.y + sizes[i].y)}px`;
  });
}
const tables = [...app.querySelectorAll<HTMLElement>('.loose-table')];
const scatterAll = () => tables.forEach(scatter);
scatterAll();
addEventListener('load', scatterAll); // once pictures (and fonts) have settled the sizes
let lastW = innerWidth;
// Re-deal only once the window has been left alone for a second, not on every frame of a resize.
let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; scatterAll(); } }, 1000);
});

// Every frame takes its picture's own proportions once the file is in, whatever ratio the data
// guessed, so nothing is letterboxed into the wrong shape (or squashed on its way into the zoom).
app.querySelectorAll<HTMLImageElement>('.shot > figure:not(.stack) > img').forEach((im) => {
  const honour = () => {
    if (!im.naturalWidth || !im.naturalHeight) return;
    const r = im.naturalWidth / im.naturalHeight;
    const shot = im.closest<HTMLElement>('.shot')!;
    shot.style.aspectRatio = `${im.naturalWidth} / ${im.naturalHeight}`;
    if (shot.classList.contains('print')) {
      shot.style.setProperty('--ratio', r.toFixed(4));
      const t = shot.closest<HTMLElement>('.loose-table');
      if (t) scatter(t);
    }
  };
  if (im.complete) honour(); else im.addEventListener('load', honour, { once: true });
});

// ---------- picture zoom ----------
initZoom(app);

// Opened at a section (lgtm.ar/#case, as the back arrow on a case's own page does): go there once the
// page is built, since the browser looks for it before it exists. Again once pictures have settled.
const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
if (target) {
  const go = () => scrollTo({ top: target.getBoundingClientRect().top + scrollY, behavior: 'instant' });
  go();
  addEventListener('load', go, { once: true });
}
