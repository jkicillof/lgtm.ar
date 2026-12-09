// Inline picture zoom. Click a picture and everything else on screen is pushed out of the way, off
// every edge, while the picture grows from its place to fill the page, on the same paper. There it
// can be zoomed (wheel, pinch, double-click, + and -) and panned (drag), and browsed with the
// project's other pictures (arrows, ← and →, or a sideways swipe). Escape, the close button, a click
// on the paper, a swipe up or down or the browser's back puts it back, and everything that was pushed away
// returns to its place.
import CLOSE_ICON from './icons/close.svg?raw';
import BACK_ICON from './icons/arrow-back.svg?raw';
import FORWARD_ICON from './icons/arrow-forward.svg?raw';

/** Longest side, in px, for pictures without a real pixel size (SVG artwork, placeholders). */
const MAX = 2000;
/** What gets pushed away: everything that can be on screen around a picture. */
const PUSHABLE = '.shot, .info-inner, .loose-text, .toc, .hairlines, .intro, .card, .hint, .contact > *';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface Slide { src: string; el: HTMLElement; title: string; alt: string; w: number; h: number }
type Box = { x: number; y: number; w: number; h: number };

/**
 * A zoomable picture carries `data-zoom`, `data-zoom-gallery` (pictures sharing it are browsed together),
 * `data-zoom-title` and `data-zoom-size` ('1270x1021', its real pixels, or a ratio like '16x10'),
 * plus `data-zoom-px` when that size is exact pixels however small, and `data-zoom-stack` for a pile.
 */
export function initZoom(root: HTMLElement) {
  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-zoom]');
    if (!el || open) return;
    e.preventDefault();
    start(el);
  });
}

/** Real pixel sizes are used as they are; ratios (and small artwork) are scaled up to MAX. */
function sizeOf(el: HTMLElement, src: string) {
  const [w, h] = (el.dataset.zoomSize ?? '1x1').split('x').map(Number);
  const vector = /\.svg($|\?)/.test(src);
  if (!vector && ('zoomPx' in el.dataset || w >= 1000 || h >= 1000)) return { w, h };
  const k = MAX / Math.max(w, h);
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

const slidesOf = (el: HTMLElement): Slide[] => {
  const title = el.dataset.zoomTitle ?? '';
  const stack = el.dataset.zoomStack?.split(' ');
  if (stack) return stack.map((src) => ({ src, el, title, alt: '', ...sizeOf(el, src) }));
  const img = el.querySelector('img')!;
  const src = img.currentSrc || img.src;
  return [{ src, el, title, alt: img.alt, ...sizeOf(el, src) }];
};

/** The picture (or, in a pile, the print) a slide flies out of and back into. */
function thumbOf(s: Slide): HTMLElement {
  if (!s.el.dataset.zoomStack) return s.el.querySelector('figure') ?? s.el;
  return s.el.querySelector<HTMLElement>(`img[src="${CSS.escape(s.src)}"]`)
    ?? s.el.querySelector<HTMLElement>('img:last-of-type') ?? s.el;
}

/** The picture's own width/height, once its thumbnail has loaded (0 if not yet known). */
function trueRatio(s: Slide) {
  const t = thumbOf(s);
  const im = t instanceof HTMLImageElement ? t : t.querySelector('img');
  return im?.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0;
}

/** A thumbnail as it lies on the page: its centre, its own (untilted) size, its tilt and its corners. */
interface Pose { cx: number; cy: number; w: number; h: number; a: number; r: number }
function poseOf(thumb: HTMLElement, root: HTMLElement, dx = 0, dy = 0): Pose {
  const b = thumb.getBoundingClientRect();
  // The tilt of the thumbnail and of everything around it up to its shot (loose prints and piles).
  let a = 0;
  for (let el: HTMLElement | null = thumb; el; el = el === root ? null : el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.rotate && cs.rotate !== 'none') a += parseFloat(cs.rotate);
    if (cs.transform && cs.transform !== 'none') {
      const m = new DOMMatrix(cs.transform);
      a += (Math.atan2(m.b, m.a) * 180) / Math.PI;
    }
  }
  const r = parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0;
  return { cx: b.left + b.width / 2 + dx, cy: b.top + b.height / 2 + dy, w: thumb.offsetWidth, h: thumb.offsetHeight, a: (a * Math.PI) / 180, r };
}

/** What stays empty on the page while a slide is out: its thumbnail, or, for a ladder or a pile
 *  (whose other pictures aren't all on the table), the whole card, count included. */
const hiddenOf = (s: Slide): HTMLElement => (s.el.dataset.zoomStack ? s.el : thumbOf(s));

const visible = (r: DOMRect) => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0;

let open = false;

/** Pictures already fetched for the zoom, so neighbours aren't asked for twice. */
const warm = new Set<string>();

function start(target: HTMLElement) {
  open = true;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = calm ? 0 : 650;

  const key = target.dataset.zoomGallery ?? '';
  const slides = [...document.querySelectorAll<HTMLElement>(`[data-zoom-gallery="${CSS.escape(key)}"]`)].flatMap(slidesOf);
  const topSrc = target.dataset.zoomStack ? target.querySelector('img:last-of-type')?.getAttribute('src') : null;
  let index = Math.max(0, slides.findIndex((s) => s.el === target && (!topSrc || s.src === topSrc)));

  // ---------- push everything else away ----------
  const from = thumbOf(slides[index]).getBoundingClientRect();
  const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
  const far = Math.hypot(innerWidth, innerHeight);
  const pushed = new Map<HTMLElement, { x: number; y: number }>();
  document.querySelectorAll<HTMLElement>(PUSHABLE).forEach((el) => {
    if (el === target || el.closest('.zoom') || [...pushed.keys()].some((p) => p.contains(el))) return;
    const r = el.getBoundingClientRect();
    if (!visible(r)) return;
    let dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
    if (Math.hypot(dx, dy) < 1) { dx = 1; dy = 0; }
    const d = Math.hypot(dx, dy);
    // Far enough that even the nearest edge leaves the screen.
    const k = (far + Math.max(r.width, r.height)) / d;
    pushed.set(el, { x: dx * k, y: dy * k });
  });
  pushed.forEach((v, el) => {
    el.style.transition = `translate ${T}ms ${EASE}`;
    el.style.translate = `${v.x.toFixed(0)}px ${v.y.toFixed(0)}px`;
  });

  // ---------- the stage: the same paper, over everything ----------
  const sbw = innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.overflow = 'hidden';
  if (sbw) document.body.style.paddingRight = `${sbw}px`;

  const stage = document.createElement('div');
  stage.className = 'zoom';
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-modal', 'true');
  stage.innerHTML = `
    <div class="zoom-bar">
      ${slides.length > 1 ? `<div class="zoom-stepper">
        <button type="button" class="zoom-btn" data-act="prev" aria-label="Previous picture">${BACK_ICON}</button>
        <span class="zoom-count"></span>
        <button type="button" class="zoom-btn" data-act="next" aria-label="Next picture">${FORWARD_ICON}</button>
      </div>` : ''}
      <h2 class="zoom-title"></h2>
      <span class="zoom-hint">
        <span class="zoom-hint-fine">Scroll or pinch to zoom · drag to move · Esc to close</span>
        <span class="zoom-hint-touch">Pinch to zoom${slides.length > 1 ? ' · swipe to browse' : ''} · swipe up or down to close</span>
      </span>
      <button type="button" class="zoom-btn zoom-close" data-act="close" aria-label="Close">${CLOSE_ICON}</button>
    </div>`;
  document.body.appendChild(stage);
  const bar = stage.querySelector<HTMLElement>('.zoom-bar')!;
  // The bar lives outside the stage: the stage's z-index makes it an isolated group, and the bar's
  // difference blending has to reach the paper and the picture behind it.
  document.body.appendChild(bar);
  // The section lines fade while the stage is open, so the paper is clear.
  document.documentElement.classList.add('is-zooming');
  bar.style.transition = `opacity ${T * 0.6}ms ${EASE} ${T * 0.4}ms`;
  requestAnimationFrame(() => { stage.classList.add('is-open'); bar.classList.add('is-open'); });

  // ---------- one picture at a time, fitted to the screen, then zoomed and panned ----------
  const M = innerWidth < 760 ? 8 : 24; // the margin around a picture at rest
  const barH = () => bar.offsetHeight || 56;
  const fit = (s: Slide): Box => {
    const aw = innerWidth - 2 * M, ah = innerHeight - 2 * M - barH();
    // Up to the screen, but never past the picture's own pixels; on sharp (retina) screens a bit
    // under them, so small bitmaps like the 512px badges stay crisp instead of looking blown up.
    const k = Math.min(aw / s.w, ah / s.h, devicePixelRatio > 1 ? 0.75 : 1);
    const w = s.w * k, h = s.h * k;
    return { x: (innerWidth - w) / 2, y: M + (ah - h) / 2, w, h };
  };
  let img: HTMLImageElement, box: Box, z = 1, px = 0, py = 0;
  let hidden: HTMLElement | null = null;
  const maxZ = () => Math.max(2, (slides[index].w / box.w) * 1.5);
  const apply = (ms = 0) => {
    img.style.transition = ms ? `transform ${ms}ms ${EASE}` : 'none';
    img.style.transform = `translate(${px}px, ${py}px) rotate(0rad) scale(${z})`;
  };
  /** The transform (and corner radius) that lays the picture exactly over a thumbnail: same centre,
   *  same tilt, scaled evenly, with the thumbnail's rounded corners. */
  const onto = (t: Pose) => {
    const k = Math.min(t.w / box.w, t.h / box.h);
    const hx = (box.w * k) / 2, hy = (box.h * k) / 2;
    const c = Math.cos(t.a), si = Math.sin(t.a);
    const tx = t.cx - box.x - (hx * c - hy * si), ty = t.cy - box.y - (hx * si + hy * c);
    return { transform: `translate(${tx}px, ${ty}px) rotate(${t.a}rad) scale(${k})`, radius: `${t.r / k}px` };
  };
  // Keep the picture on screen: centred while it fits, edges no further in than the screen's once it doesn't.
  const clamp = () => {
    const w = box.w * z, h = box.h * z, top = 0, bottom = innerHeight - barH();
    px = w <= innerWidth ? (innerWidth - w) / 2 - box.x : Math.min(-box.x, Math.max(innerWidth - w - box.x, px));
    py = h <= bottom - top ? (bottom - top - h) / 2 + top - box.y : Math.min(top - box.y, Math.max(bottom - h - box.y, py));
    if (z === 1) { px = 0; py = 0; }
  };
  const zoomAt = (nz: number, x: number, y: number, ms = 0) => {
    nz = Math.min(maxZ(), Math.max(1, nz));
    const ox = x - box.x, oy = y - box.y;
    px = ox - (ox - px) * (nz / z);
    py = oy - (oy - py) * (nz / z);
    z = nz;
    clamp();
    apply(ms);
  };

  const place = (s: Slide, fromPose?: Pose) => {
    // Honour the file's own proportions, whatever the data says.
    const r = trueRatio(s);
    if (r && Math.abs(s.w / s.h - r) > 0.005) s.h = Math.round(s.w / r);
    box = fit(s);
    z = 1; px = 0; py = 0;
    const el = document.createElement('img');
    el.className = 'zoom-img';
    // Pictures shown on a white frame (logos, icons, drawings) keep the same margin as on the page:
    // 8% of the short side, so nothing grows or shrinks inside the frame on the way in and out.
    if (s.el.querySelector('figure.fit-contain')) {
      el.classList.add('is-framed');
      el.style.padding = `${0.08 * Math.min(box.w, box.h)}px`;
    }
    el.src = s.src; el.alt = s.alt; el.draggable = false;
    const size = () => {
      Object.assign(el.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      if (el.classList.contains('is-framed')) el.style.padding = `${0.08 * Math.min(box.w, box.h)}px`;
    };
    size();
    stage.appendChild(el);
    img = el;
    // A picture whose proportions weren't known yet (one deep in a pile, say) gets its box
    // corrected as soon as the file is in, so it's never stretched.
    const correct = () => {
      const nw = el.naturalWidth, nh = el.naturalHeight;
      if (!nw || !nh) return;
      // Bitmaps: their real pixel size. Vectors: their proportions, at the size they already have.
      const vector = /\.svg($|\?)/.test(s.src);
      const w = vector ? s.w : nw, h = vector ? Math.round(s.w * nh / nw) : nh;
      if (w === s.w && Math.abs(h - s.h) < 2) return;
      s.w = w; s.h = h;
      if (img !== el) return;
      box = fit(s);
      size();
      // Its transform already ends at rest (scale 1, no pan): leave it, so a slide or the
      // opening flight in progress isn't cut short.
      z = 1; px = 0; py = 0;
    };
    if (el.complete) correct(); else el.addEventListener('load', correct, { once: true });
    if (fromPose) {
      // Start exactly over the thumbnail (tilt and rounded corners included), then grow into place.
      const f = onto(fromPose);
      img.style.transformOrigin = '0 0';
      img.style.transform = f.transform;
      img.style.borderRadius = f.radius;
      img.getBoundingClientRect();
      px = 0; py = 0;
      img.style.transition = `transform ${T}ms ${EASE}, border-radius ${T}ms ${EASE}`;
      img.style.transform = 'translate(0px, 0px) rotate(0rad) scale(1)';
      img.style.borderRadius = '';
    } else {
      img.style.transformOrigin = '0 0';
      apply();
    }
    // The thumbnail it came out of stays empty while it's out (and so does the one first opened,
    // which wasn't pushed away: it sits right under the picture).
    if (hidden && hidden !== openedCard) hidden.style.visibility = '';
    hidden = hiddenOf(s);
    hidden.style.visibility = 'hidden';
  };

  const title = bar.querySelector<HTMLElement>('.zoom-title')!;
  const count = bar.querySelector<HTMLElement>('.zoom-count');
  const render = () => {
    title.textContent = slides[index].title;
    if (count) count.textContent = `${index + 1} / ${slides.length}`;
    preload();
  };
  // The pictures on either side get fetched and decoded ahead, so browsing to one shows it at once
  // (the page's own thumbnails further down may not have loaded yet).
  const preload = () => {
    if (slides.length < 2) return;
    for (const step of [1, -1]) {
      const src = slides[(index + step + slides.length) % slides.length].src;
      if (warm.has(src)) continue;
      warm.add(src);
      const im = new Image();
      im.src = src;
      im.decode().catch(() => warm.delete(src)); // a failed one can be tried again next time
    }
  };
  const opened = thumbOf(slides[index]);
  const openedCard = hiddenOf(slides[index]);
  place(slides[index], poseOf(opened, slides[index].el));
  render();

  const go = (step: number, from = 0) => {
    if (slides.length < 2) return;
    // Past the last picture comes the first again, and before the first, the last.
    const i = (index + step + slides.length) % slides.length;
    // Like pages side by side, each a screen wide: the old picture slides a whole screen out
    // while the new one slides in from the other side, at the same pace, so they never overlap.
    const W = innerWidth;
    const slide = `transform ${T * 0.7}ms ${EASE}`;
    const old = img;
    old.style.transition = slide;
    old.style.transform = `translate(${-step * W}px, 0px) ${old.style.transform}`;
    setTimeout(() => old.remove(), T * 0.7);
    index = i;
    place(slides[index]);
    img.style.transition = 'none';
    // (After a swipe the new one starts right beside where the old one was let go.)
    img.style.transform = `translate(${step * W + from}px, 0px) rotate(0rad) scale(1)`;
    img.getBoundingClientRect();
    img.style.transition = slide;
    img.style.transform = 'translate(0px, 0px) rotate(0rad) scale(1)';
    render();
  };

  // ---------- closing: the picture flies home and everything comes back ----------
  // The zoom takes a step in the browser's history, so Back (or a phone's back gesture) closes it
  // instead of leaving the page; closing it any other way takes that step back out.
  history.pushState({ zoom: true }, '');
  const onPop = () => close(true);
  addEventListener('popstate', onPop);
  const close = (fromHistory = false) => {
    if (!open) return;
    open = false;
    removeEventListener('popstate', onPop);
    if (!fromHistory && history.state?.zoom) history.back();
    const s = slides[index];
    const thumb = thumbOf(s);
    const p = pushed.get(s.el);
    const r = thumb.getBoundingClientRect();
    // Where its thumbnail will be once it's back from being pushed.
    const home = new DOMRect(r.left - (p?.x ?? 0), r.top - (p?.y ?? 0), r.width, r.height);
    const goesHome = visible(home);
    img.style.transition = `transform ${T}ms ${EASE}, border-radius ${T}ms ${EASE}, opacity ${T * 0.6}ms ${EASE}`;
    if (goesHome) {
      const f = onto(poseOf(thumb, s.el, -(p?.x ?? 0), -(p?.y ?? 0)));
      img.style.transform = f.transform;
      img.style.borderRadius = f.radius;
    } else {
      img.style.opacity = '0';
    }
    stage.classList.remove('is-open');
    bar.classList.remove('is-open');
    bar.style.transition = `opacity ${T * 0.3}ms ${EASE}`;
    document.documentElement.classList.remove('is-zooming');
    pushed.forEach((_, el) => { el.style.translate = ''; });
    setTimeout(() => {
      if (hidden) hidden.style.visibility = '';
      openedCard.style.visibility = '';
      pushed.forEach((_, el) => { el.style.transition = ''; });
      stage.remove();
      bar.remove();
      document.documentElement.style.overflow = '';
      document.body.style.paddingRight = '';
      removeEventListener('keydown', onKey);
      removeEventListener('resize', onResize);
      if (!goesHome) s.el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      (s.el.querySelector<HTMLElement>('.shot-btn') ?? s.el).focus({ preventScroll: true });
    }, T + 20);
  };

  // ---------- input ----------
  bar.addEventListener('click', (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'prev') go(-1);
    else if (act === 'next') go(1);
    else if (act === 'close') close();
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab') {
      // It's a modal: Tab and Shift+Tab go round the bar's buttons, never out onto the page behind.
      const stops = [...bar.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const at = stops.indexOf(document.activeElement as HTMLButtonElement);
      const next = at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
      stops[next]?.focus();
    } else if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === '+' || e.key === '=') zoomAt(z * 1.5, innerWidth / 2, innerHeight / 2, 250);
    else if (e.key === '-') zoomAt(z / 1.5, innerWidth / 2, innerHeight / 2, 250);
    else return;
    e.preventDefault();
  };
  addEventListener('keydown', onKey);
  const onResize = () => {
    const cur = slides[index];
    box = fit(cur);
    Object.assign(img.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
    clamp(); apply();
  };
  addEventListener('resize', onResize);

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomAt(z * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
  }, { passive: false });
  stage.addEventListener('dblclick', (e) => {
    if (e.target !== img) return;
    if (z > 1.01) zoomAt(1, e.clientX, e.clientY, 300);
    else zoomAt(Math.min(maxZ(), 2.5), e.clientX, e.clientY, 300);
  });

  // Drag to pan, pinch to zoom; a click (no drag) on the paper closes. At full view a swipe sideways
  // browses and a swipe up or down closes: the picture follows the finger, shrinking a little, and
  // goes home if let go far enough (or flicked), or settles back if not. The first few pixels of a
  // gesture decide which way it goes, so the two never mix.
  const pts = new Map<number, { x: number; y: number }>();
  let moved = 0, swipe = 0, swipeY = 0, axis: '' | 'x' | 'y' = '', t0 = 0, pinch0 = 0, z0 = 1, downOnImg = false;
  // A drag up closes as well as a drag down.
  const toClose = () => Math.abs(swipeY);
  const drop = () => {
    const d = swipeY;
    const k = 1 - Math.min(toClose() / innerHeight, 1) * 0.3;
    img.style.transition = 'none';
    img.style.transform = `translate(${(box.w * (1 - k)) / 2}px, ${d + (box.h * (1 - k)) / 2}px) rotate(0rad) scale(${k})`;
  };
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.zoom-bar')) return;
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { stage.classList.add('is-grabbing'); moved = 0; swipe = 0; swipeY = 0; axis = ''; t0 = e.timeStamp; downOnImg = e.target === img; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch0 = Math.hypot(a.x - b.x, a.y - b.y); z0 = z;
    }
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    moved += Math.abs(dx) + Math.abs(dy);
    swipe += dx; swipeY += dy;
    p.x = e.clientX; p.y = e.clientY;
    if (!axis && moved > 10) axis = Math.abs(swipeY) > Math.abs(swipe) ? 'y' : 'x';
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0) zoomAt(z0 * (d / pinch0), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (z > 1) {
      px += dx; py += dy; clamp(); apply();
    } else if (axis === 'y') {
      drop();
    } else if (axis === 'x') {
      // Sideways the picture follows the finger, a whole screen at most; with nothing to browse
      // to it only gives a little.
      const d = slides.length < 2 ? swipe / 4 : Math.max(-innerWidth, Math.min(innerWidth, swipe));
      img.style.transition = 'none';
      img.style.transform = `translate(${d}px, 0px) rotate(0rad) scale(1)`;
    }
  });
  const up = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch0 = 0;
    if (!pts.size) stage.classList.remove('is-grabbing');
    if (pts.size) return;
    const back = () => { px = 0; py = 0; apply(250); }; // not far enough: it settles back in place
    if (e.type !== 'pointerup') { if (z === 1 && axis) back(); return; }
    if (moved < 6 && !downOnImg) close(); // a click on the paper
    else if (z === 1 && axis === 'y') {
      const flick = toClose() > 30 && toClose() / Math.max(1, e.timeStamp - t0) > 0.5;
      if (toClose() > 100 || flick) close(); // a swipe up or down closes
      else back();
    } else if (z === 1 && axis === 'x') {
      const flick = Math.abs(swipe) > 30 && Math.abs(swipe) / Math.max(1, e.timeStamp - t0) > 0.5;
      if (slides.length > 1 && (Math.abs(swipe) > Math.min(innerWidth / 4, 120) || flick)) go(swipe < 0 ? 1 : -1, swipe); // a swipe browses
      else back();
    }
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  stage.querySelector<HTMLButtonElement>('.zoom-close')!.focus({ preventScroll: true });
}
