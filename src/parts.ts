// Pieces shared by the full portfolio and the single-case pages: a case's markup, the contact
// footer and its clock, and the gallery pictures' behaviour.
import { art } from './art';
import { SKILLS, type Card, type Project, type Shot } from './content';
import SHARE_ICON from './icons/share.svg?raw';
import CHECK_ICON from './icons/check.svg?raw';
import GITHUB_ICON from './icons/github.svg?raw';
import LINKEDIN_ICON from './icons/linkedin.svg?raw';

const EMAIL = 'jkicillof@gmail.com';
const PHONE = '+54 9 11 6866-5344';
const WHATSAPP = 'https://wa.me/5491168665344';
const GITHUB = 'https://github.com/jkicillof';
const LINKEDIN = 'https://www.linkedin.com/in/jonathan-kicillof/';
const TZ = 'America/Argentina/Buenos_Aires';

/** A case's skills, in the site's order. In the portfolio each one filters the cases to those that share it;
 *  on a case's own page each one leads to the portfolio, filtered, at this case. */
export const tagsHtml = (p: Project, links = false) => `<ul class="tags" aria-label="Show only cases with">${SKILLS
  .filter((s) => p.tags.includes(s))
  .map((s) => `<li>${links
    ? `<a class="tag" href="/?tag=${encodeURIComponent(s)}#${p.id}">${s}</a>`
    : `<button type="button" class="tag" data-skill="${s}" aria-pressed="false">${s}</button>`}</li>`)
  .join('')}</ul>`;

/** Each gallery picture is unmasked from one side; the side varies picture to picture. */
export const REVEAL_FROM = ['bottom', 'left', 'top', 'right'];

/** A real button laid over a zoomable picture (a <button> can't hold its <figure>): it's what the
 *  keyboard reaches and what a screen reader announces. Its click bubbles up to the picture. */
export const zoomButton = (label: string) => `<button type="button" class="shot-btn" aria-label="Zoom${label ? `: ${label}` : ''}"></button>`;

/** The attributes that make a picture zoomable, browsed together with the rest of its project. */
export const zoomAttrs = (p: Project, s: Shot) =>
  `data-zoom
    data-zoom-gallery="${p.id}" data-zoom-title="${p.title}" data-zoom-size="${s.size ?? s.ratio.replace(/\s*\/\s*/, 'x')}"${s.size ? ' data-zoom-px' : ''}${s.stack ? ` data-zoom-stack="${s.stack.join(' ')}"` : ''}`;

/**
 * A pile of prints: the first three pictures, the first one on top. The one at the bottom sits
 * square in the frame like any other picture; the two above it are a little askew.
 * The zoom opens at the top one, which is also the first of the pile.
 */
export function stackHtml(srcs: string[], seed: number) {
  const jitter = (max: number) => (Math.random() * 2 - 1) * max;
  const tilt = (k: number) => (k % 2 ? 1 : -1) * (2 + Math.random() * 2.5); // alternate sides, 2–4.5°
  const cards = srcs.slice(0, 3).reverse(); // drawn bottom first
  return `<figure class="stack" data-from="${REVEAL_FROM[seed % REVEAL_FROM.length]}">
    ${cards.map((src, k) => `<img src="${src}" alt="" loading="lazy"
      style="--r:${k ? tilt(k).toFixed(1) : 0}deg; --x:${k ? jitter(2.5).toFixed(1) : 0}%; --y:${k ? jitter(2.5).toFixed(1) : 0}%" />`).join('')}
  </figure>`;
}

export function ratio(r: string) {
  const [a, b] = r.split('/').map(Number);
  return a / b;
}

/** A main case: its text on one side, its gallery on the other. */
export function projectHtml(p: Project, solo = false) {
  return `<section class="project" id="${p.id}" aria-labelledby="${p.id}-title">
      <div class="info">
        <div class="info-inner">
          <p class="index">${p.kicker}</p>
          <h2 id="${p.id}-title">${p.title}</h2>
          ${p.subtitle ? `<p class="subtitle">${p.subtitle}</p>` : ''}
          <p>${p.description}</p>
          ${tagsHtml(p, solo)}
          ${shareHtml(p)}
        </div>
      </div>
      <div class="gallery">
        ${p.shots.map((s) => `
          <div class="shot" ${zoomAttrs(p, s)}
            style="grid-column:${s.start ? `${s.start} / span ${s.span}` : `span ${s.span}`}; aspect-ratio:${s.ratio}">
          ${s.stack ? stackHtml(s.stack, s.seed) : `<figure data-from="${REVEAL_FROM[s.seed % REVEAL_FROM.length]}"${s.fit ? ` class="fit-${s.fit}"` : ''}>
            <img src="${s.src ?? art(s.seed, 800, Math.round(800 / ratio(s.ratio)))}" alt="${s.alt ?? ''}" loading="lazy" />
          </figure>`}${zoomButton(s.alt ?? '')}</div>`).join('')}
      </div>
    </section>`;
}

/** The contact footer. On a single-case page the way back to the intro leaves for the full portfolio. */
export const contactHtml = (solo = false) => `
  <footer class="contact" id="contact" aria-label="Contact">
    <div class="flow">
      <p class="lead ask">Looks good to you?</p>
      <div class="branch">
        <p class="lead"><span class="choice">Yes</span><span>Let’s talk. I’m in Buenos Aires, where it’s <time class="clock">--:--:--</time> <span class="tz"></span>.</span></p>
        <address>
          <a class="big" href="mailto:${EMAIL}">${EMAIL}</a>
          <a class="big" href="${WHATSAPP}" target="_blank" rel="noopener">${PHONE}</a>
          <a class="elsewhere" href="${GITHUB}" target="_blank" rel="noopener" aria-label="GitHub: jkicillof">${GITHUB_ICON}<span>jkicillof</span></a>
          <a class="elsewhere" href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="LinkedIn: jonathan-kicillof">${LINKEDIN_ICON}<span>jonathan-kicillof</span></a>
        </address>
      </div>
      <div class="branch">
        <p class="lead"><span class="choice">No</span><span><a href="${solo ? '/' : ''}#intro">Take another look</a>.</span></p>
      </div>
    </div>
    <p class="credit">Designed and built by me with TypeScript, Vite and Matter.js · <a href="${GITHUB}/lgtm.ar" target="_blank" rel="noopener">Source on GitHub</a><br />Project screens from <a href="https://manas.tech" target="_blank" rel="noopener">Manas.Tech</a>, <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a></p>
  </footer>
`;

/** Starts the Buenos Aires clock in the contact footer. */
export function initClock(app: HTMLElement) {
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
}

/** A case's share button, top right of its text column: copies the case's link, then shows a check for 2 s. */
const shareHtml = (p: Project) =>
  `<button class="share-btn" type="button" data-share="${p.minor ? '#' : ''}${p.id}" aria-label="Copy link to ${p.title}"><span class="i-share">${SHARE_ICON}</span><span class="i-check">${CHECK_ICON}</span></button>`;

/** A short note at the bottom of the screen that hides itself after a moment (and is read out by screen readers). */
let snack: HTMLElement | null = null;
let snackTimer = 0;
export function toast(text: string, ms = 2000) {
  if (!snack) {
    snack = Object.assign(document.createElement('div'), { className: 'snackbar' });
    snack.setAttribute('role', 'status');
    document.body.append(snack);
    snack.getBoundingClientRect(); // so the first one slides in too
  }
  snack.textContent = text;
  snack.classList.add('is-shown');
  clearTimeout(snackTimer);
  snackTimer = window.setTimeout(() => snack!.classList.remove('is-shown'), ms);
}

/** Wires every share button in `app`: a main case's link is its own page; a small project's, its place in the portfolio. */
export function initShare(app: HTMLElement) {
  const timers = new WeakMap<HTMLElement, number>();
  app.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.share-btn');
    if (!btn) return;
    const url = `${location.origin}/${btn.dataset.share}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older or locked-down browsers: copy through a hidden field instead.
      const field = Object.assign(document.createElement('textarea'), { value: url });
      field.style.cssText = 'position:fixed;opacity:0';
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    const label = btn.getAttribute('aria-label')!;
    toast('Link copied');
    btn.classList.add('is-done');
    btn.setAttribute('aria-label', 'Link copied');
    clearTimeout(timers.get(btn));
    timers.set(btn, window.setTimeout(() => { btn.classList.remove('is-done'); btn.setAttribute('aria-label', label); }, 2000));
  });
}

/** A card on the start table, inside its box (the box itself is made by the caller). */
export function cardHtml(c: Card) {
  if (c.kind === 'photo') return `<img src="${c.src ?? art(c.seed, c.w * 2, c.h * 2)}" alt="" draggable="false" />${c.caption ? `<small class="caption">${c.caption}</small>` : ''}`;
  // Only the parts a card actually has: no empty eyebrow, title or footer line.
  const eyebrow = c.eyebrow ? `<span class="eyebrow">${c.eyebrow}</span>` : '';
  const title = c.title ? `<strong>${c.title}</strong>` : '';
  const text = c.text ? `<small>${c.text}</small>` : '';
  if (c.kind === 'thumb') return `<img class="thumb" src="${c.src ?? art(c.seed, 400, 300)}" alt="" /><div class="txt">${eyebrow}${title}${text}</div>`;
  if (c.big) return `<div class="txt big">${title}${text}</div>`;
  return `<div class="txt">${eyebrow}${title}${text}</div>`;
}
