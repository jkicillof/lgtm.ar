import '@fontsource-variable/archivo';
import './style.css';
import { art, rng } from './art';
import { makeCards, PROJECTS, type Card } from './content';
import { scramble } from './scramble';
import { Table } from './table';
import MENU_ICON from './icons/menu-open.svg?raw';
import CLOSE_ICON from './icons/close.svg?raw';

const EMAIL = 'jkicillof@gmail.com';
const PHONE = '+54 9 11 6866-5344';
const WHATSAPP = 'https://wa.me/5491168665344';
const TZ = 'America/Argentina/Buenos_Aires';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = document.getElementById('app')!;

// ---------- markup ----------
const tags = (ts: string[]) => `<ul class="tags">${ts.map((t) => `<li>${t}</li>`).join('')}</ul>`;

/** Each gallery picture is unmasked from one side; the side varies picture to picture. */
const REVEAL_FROM = ['bottom', 'left', 'top', 'right'];

app.innerHTML = `
  <div class="progress" aria-hidden="true"><i></i></div>
  <nav class="toc" aria-label="Sections">
    <button class="toc-btn" type="button" aria-expanded="false" aria-controls="toc-panel" aria-label="Sections">
      <span class="i-menu">${MENU_ICON}</span><span class="i-close">${CLOSE_ICON}</span>
    </button>
    <div class="toc-panel" id="toc-panel"><ol class="toc-list">
      <li><a href="#intro"><span class="n">00</span>Intro</a></li>
      ${PROJECTS.map((p, i) => `<li><a href="#${p.id}"><span class="n">${String(i + 1).padStart(2, '0')}</span>${p.title}</a></li>`).join('')}
      <li><a href="#contact"><span class="n">${String(PROJECTS.length + 1).padStart(2, '0')}</span>Contact</a></li>
    </ol></div>
  </nav>
  <section class="hero" id="intro" aria-label="Intro">
    <div class="stage">
      <div class="hairlines" aria-hidden="true">
        <!-- Placed around the text by layoutIntro(), so they never cross it. -->
        <i class="h top"></i>
        <i class="h dashed bottom"></i>
        <i class="v dashed left"></i>
        <i class="v right"></i>
        <i class="v dashed tick"></i>
      </div>
      <div class="intro">
        <h1 class="phrase">lgtm
          <span class="entry">
            <span class="pron" aria-hidden="true">/ˌɛl dʒiː tiː ˈɛm/ <i>abbr.</i></span>
            <span class="sense"><span class="n">1.</span> <span class="def">looks good to me</span></span>
          </span>
        </h1>
        <div class="bio">
          <p>I’m Jonathan Kicillof, a designer and front-end developer based in Buenos Aires. I work mostly on interaction design, front-end, data visualization, icons and illustration. I enjoy finding elegant solutions to complex problems, usually in flip-flops.</p>
          <p>I’ve been teaching design at university since 2006, which keeps me explaining my decisions out loud and learning from people who see things differently.</p>
        </div>
      </div>
      <div class="cards" aria-hidden="true"></div>
      <p class="hint" aria-hidden="true">Scroll</p>
    </div>
  </section>

  ${PROJECTS.map((p) => `
    <section class="project" id="${p.id}" aria-labelledby="${p.id}-title">
      <div class="info">
        <div class="info-inner">
          <span class="index">${p.kicker}</span>
          <h2 id="${p.id}-title">${p.title}</h2>
          ${p.subtitle ? `<p class="subtitle">${p.subtitle}</p>` : ''}
          <p>${p.description}</p>
          ${tags(p.tags)}
        </div>
      </div>
      <div class="gallery">
        ${p.shots.map((s) => `
          <figure data-from="${REVEAL_FROM[s.seed % REVEAL_FROM.length]}" style="grid-column:${s.start ? `${s.start} / span ${s.span}` : `span ${s.span}`}; aspect-ratio:${s.ratio}">
            <img src="${art(s.seed, 800, Math.round(800 / ratio(s.ratio)))}" alt="" loading="lazy" />
          </figure>`).join('')}
      </div>
    </section>`).join('')}

  <footer class="contact" id="contact" aria-label="Contact">
    <p class="lead">Looks good to you? Let’s talk.</p>
    <a class="big" href="mailto:${EMAIL}">${EMAIL}</a>
    <a class="big" href="${WHATSAPP}" target="_blank" rel="noopener">${PHONE}</a>
    <div class="where">
      <span>Based in Buenos Aires</span>
      <span><time class="clock">--:--:--</time> <span class="tz"></span></span>
    </div>
  </footer>
`;

function ratio(r: string) {
  const [a, b] = r.split('/').map(Number);
  return a / b;
}

// ---------- the table of cards ----------
function cardHtml(c: Card) {
  if (c.kind === 'photo') return `<img src="${c.src ?? art(c.seed, c.w * 2, c.h * 2)}" alt="" draggable="false" />`;
  if (c.kind === 'thumb') {
    return `<img class="thumb" src="${art(c.seed, 400, 300)}" alt="" />
      <div class="txt"><span class="eyebrow">${c.eyebrow}</span><strong>${c.title}</strong><small>${c.text}</small></div>`;
  }
  if (c.big) return `<div class="txt big"><strong>${c.title}</strong><small>${c.text}</small></div>`;
  return `<div class="txt"><span class="eyebrow">${c.eyebrow}</span><strong>${c.title}</strong><small>${c.text}</small></div>`;
}

const hero = app.querySelector<HTMLElement>('.hero')!;
const bar = app.querySelector<HTMLElement>('.progress i')!;
const stage = app.querySelector<HTMLElement>('.stage')!;
const layer = app.querySelector<HTMLElement>('.cards')!;
const rand = rng(Date.now() % 100000);
const small = innerWidth < 760;
const unit = Math.min(1.15, Math.max(0.6, innerWidth / 1440));
const cards = makeCards(small ? 9 : 16, rand);
const els = cards.map((c) => {
  const el = document.createElement('div');
  el.className = `card ${c.kind}${c.kind === 'text' && c.big ? ' big' : ''}`;
  el.innerHTML = cardHtml(c);
  layer.appendChild(el);
  return { el, w: Math.round(c.w * unit), h: Math.round(c.h * unit) };
});
const table = new Table(stage, els, rand, calm);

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
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- project titles slide in as their section arrives ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.target.classList.toggle('is-in', e.isIntersecting)),
  { rootMargin: '-35% 0px -35% 0px' },
);
app.querySelectorAll('.project').forEach((s) => io.observe(s));

// ---------- intro layout: glyph-accurate alignment and hairlines ----------
// CSS boxes don't match where letters are actually drawn (side bearings, ascenders, the g's tail),
// so the headline's real ink is measured on a canvas and mapped back onto the page.
const phrase = app.querySelector<HTMLElement>('.phrase')!;
const bio = app.querySelector<HTMLElement>('.bio')!;
const intro = app.querySelector<HTMLElement>('.intro')!;
const measureCtx = document.createElement('canvas').getContext('2d')!;
function layoutIntro() {
  const node = phrase.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const word = (node.textContent ?? '').trim();
  const cs = getComputedStyle(phrase);
  measureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  measureCtx.letterSpacing = cs.letterSpacing;
  const m = measureCtx.measureText(word);
  const range = document.createRange();
  range.setStart(node, 0);
  range.setEnd(node, word.length);
  const box = range.getBoundingClientRect(); // the text's content area: font ascent to descent
  const st = stage.getBoundingClientRect();
  const baseline = box.top + m.fontBoundingBoxAscent;
  const ink = {
    left: box.left - m.actualBoundingBoxLeft - st.left,
    top: baseline - m.actualBoundingBoxAscent - st.top,
  };
  // The paragraph (and, on narrow screens, the dictionary entry above it) starts exactly where the l's stem starts.
  const alignToInk = (el: HTMLElement) => {
    el.style.marginLeft = '0px';
    el.style.marginLeft = `${(ink.left - (el.getBoundingClientRect().left - st.left)).toFixed(1)}px`;
  };
  alignToInk(bio);
  const entryEl = phrase.querySelector<HTMLElement>('.entry')!;
  if (getComputedStyle(entryEl).position === 'static') alignToInk(entryEl);
  else entryEl.style.marginLeft = '';
  stage.style.setProperty('--ink-left', `${ink.left.toFixed(1)}px`);

  // Hairlines: just outside the text block, never through it.
  const block = intro.getBoundingClientRect();
  const entryR = phrase.querySelector('.entry')!.getBoundingClientRect();
  const right = Math.max(box.right, bio.getBoundingClientRect().right, entryR.right) - st.left;
  const bottom = bio.getBoundingClientRect().bottom - st.top;
  const gap = Math.max(24, st.height * 0.035);
  const vw = st.width, vh = st.height;
  // Each line carries its own length in px, like a measurement on a spec sheet.
  const set = (sel: string, css: Partial<CSSStyleDeclaration>, len: number) => {
    const el = stage.querySelector<HTMLElement>(`.hairlines .${sel}`)!;
    Object.assign(el.style, css);
    el.dataset.len = String(Math.round(len));
  };
  const topY = ink.top - gap;
  const leftX = Math.min(vw * 0.09, ink.left - gap);
  const rightX = Math.max(vw * 0.91, right + gap);
  set('top', { top: `${topY}px`, display: topY > 8 ? '' : 'none' }, vw);
  set('bottom', { top: `${bottom + gap}px`, display: bottom + gap < vh - 8 ? '' : 'none' }, vw);
  set('left', { left: `${leftX}px`, display: leftX > 8 ? '' : 'none' }, vh);
  set('right', { left: `${rightX}px`, display: rightX < vw - 8 ? '' : 'none' }, vh);
  // A short tick from the top edge down to the top line, over the gap between t and m.
  set('tick', { left: `${(block.left - st.left + block.width * 0.62).toFixed(1)}px`, top: '0px', bottom: 'auto', height: `${Math.max(0, topY)}px` }, Math.max(0, topY));
}
document.fonts.ready.then(layoutIntro);
addEventListener('resize', layoutIntro);

// ---------- lgtm, the dictionary entry ----------
// Its senses cycle on their own (and on click), each new one decoding in.
const SENSES = [
  'looks good to me',
  'lean, gorgeous, tested, maintainable',
  'loves good typography, mostly',
  'looks good, tests missing',
  'likes grids too much',
  'let’s get this merged',
  'logos, glyphs, type, motion',
];
const entry = app.querySelector<HTMLElement>('.entry')!;
const senseN = entry.querySelector<HTMLElement>('.n')!;
const senseDef = entry.querySelector<HTMLElement>('.def')!;
let sense = 0;
function nextSense() {
  sense = (sense + 1) % SENSES.length;
  senseN.textContent = `${sense + 1}.`;
  scramble(senseDef, SENSES[sense]);
}
let senseTimer = setInterval(nextSense, 4200);
entry.addEventListener('click', () => {
  clearInterval(senseTimer);
  nextSense();
  senseTimer = setInterval(nextSense, 4200);
});

// ---------- Buenos Aires clock ----------
const clock = app.querySelector<HTMLTimeElement>('.clock')!;
const tz = app.querySelector<HTMLElement>('.tz')!;
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const zoneFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' });
function tick() {
  const now = new Date();
  clock.textContent = timeFmt.format(now);
  clock.dateTime = now.toISOString();
  const off = zoneFmt.formatToParts(now).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT-3';
  tz.textContent = `${off} · ART`;
}
tick();
setInterval(tick, 1000);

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
  tocTargets.forEach((t, i) => { if (t.getBoundingClientRect().top <= line) k = i; });
  if (k === tocActive) return;
  tocLinks[tocActive]?.removeAttribute('aria-current');
  tocLinks[k].setAttribute('aria-current', 'true');
  tocActive = k;
  revealInList(tocLinks[k]);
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
app.querySelectorAll('.gallery figure').forEach((f) => reveal.observe(f));
