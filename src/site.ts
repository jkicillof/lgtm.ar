// The full site: the card table intro, the projects, the section index and the contact footer.
import { art, rng } from './art';
import { makeCards, PROJECTS, type Card } from './content';
import { introHtml, initIntro } from './intro';
import { Table } from './table';
import { initZoom } from './zoom';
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
      ${introHtml(`
          <p>I’m Jonathan Kicillof, a designer and front-end developer based in Buenos Aires. I work mostly on interaction design, front-end, data visualization, icons and illustration. I enjoy finding elegant solutions to complex problems, usually in flip-flops.</p>
          <p>Most of the work below I did at <a href="https://manas.tech" target="_blank" rel="noopener">Manas.Tech</a>, as art director.</p>
          <p>I’ve also been teaching design at university since 2006, which keeps me explaining my decisions out loud and learning from people who see things differently.</p>
        `)}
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
          <div class="shot" data-zoom tabindex="0" role="button" aria-label="Zoom${s.alt ? `: ${s.alt}` : ''}"
            data-zoom-gallery="${p.id}" data-zoom-title="${p.title}" data-zoom-size="${s.size ?? s.ratio.replace(/\s*\/\s*/, 'x')}"${s.size ? ' data-zoom-px' : ''}${s.stack ? ` data-zoom-stack="${s.stack.join(' ')}"` : ''}
            style="grid-column:${s.start ? `${s.start} / span ${s.span}` : `span ${s.span}`}; aspect-ratio:${s.ratio}">
          ${s.stack ? stackHtml(s.stack, s.seed) : `<figure data-from="${REVEAL_FROM[s.seed % REVEAL_FROM.length]}"${s.fit ? ` class="fit-${s.fit}"` : ''}>
            <img src="${s.src ?? art(s.seed, 800, Math.round(800 / ratio(s.ratio)))}" alt="${s.alt ?? ''}" loading="lazy" />
          </figure>`}</div>`).join('')}
      </div>
    </section>`).join('')}

  <footer class="contact" id="contact" aria-label="Contact">
    <p class="lead">Looks good to you? Let’s talk.</p>
    <a class="big" href="mailto:${EMAIL}">${EMAIL}</a>
    <a class="big" href="${WHATSAPP}" target="_blank" rel="noopener">${PHONE}</a>
    <div class="where">
      <span>Based in Buenos Aires · <time class="clock">--:--:--</time> <span class="tz"></span></span>
    </div>
    <p class="credit">Project screens from <a href="https://manas.tech" target="_blank" rel="noopener">Manas.Tech</a>, <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a></p>
  </footer>
`;

/**
 * A pile of prints: the first three pictures, the first one on top. The one at the bottom sits
 * square in the frame like any other picture; the two above it are a little askew.
 * The zoom opens at the top one, which is also the first of the pile.
 */
function stackHtml(srcs: string[], seed: number) {
  const jitter = (max: number) => (Math.random() * 2 - 1) * max;
  const tilt = (k: number) => (k % 2 ? 1 : -1) * (2 + Math.random() * 2.5); // alternate sides, 2–4.5°
  const cards = srcs.slice(0, 3).reverse(); // drawn bottom first
  return `<figure class="stack" data-from="${REVEAL_FROM[seed % REVEAL_FROM.length]}">
    ${cards.map((src, k) => `<img src="${src}" alt="" loading="lazy"
      style="--r:${k ? tilt(k).toFixed(1) : 0}deg; --x:${k ? jitter(2.5).toFixed(1) : 0}%; --y:${k ? jitter(2.5).toFixed(1) : 0}%" />`).join('')}
  </figure>`;
}

function ratio(r: string) {
  const [a, b] = r.split('/').map(Number);
  return a / b;
}

// ---------- the table of cards ----------
function cardHtml(c: Card) {
  if (c.kind === 'photo') return `<img src="${c.src ?? art(c.seed, c.w * 2, c.h * 2)}" alt="" draggable="false" />`;
  if (c.kind === 'thumb') {
    return `<img class="thumb" src="${c.src ?? art(c.seed, 400, 300)}" alt="" />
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
// Only once: on the way out they don't fade, they just scroll away as the next section's title takes over.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }),
  { rootMargin: '-35% 0px -35% 0px' },
);
app.querySelectorAll('.project').forEach((s) => io.observe(s));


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
  tz.textContent = off;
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
// The grid cell is observed, not the figure: a fully masked figure never counts as intersecting.
app.querySelectorAll('.gallery .shot').forEach((f) => reveal.observe(f));

// ---------- intro ----------
initIntro(stage);

// ---------- picture zoom ----------
initZoom(app);
