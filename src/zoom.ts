// Picture zoom, the same way as in wolko-rubric: click a picture and it grows from its place into a
// full-screen viewer (PhotoSwipe). Pinch or scroll to zoom, swipe between the project's pictures,
// drag down (or press Escape, or the close button) to put it back.
// PhotoSwipe and its CSS load on the first open, so they cost nothing until someone zooms.
import type PhotoSwipe from 'photoswipe';
import type { SlideData } from 'photoswipe';
import CLOSE_ICON from './icons/close.svg?raw';
import BACK_ICON from './icons/arrow-back.svg?raw';
import FORWARD_ICON from './icons/arrow-forward.svg?raw';

/** Longest side, in px, for pictures without a real pixel size (SVG artwork, placeholders). */
const MAX = 2000;

interface ZoomSlide extends SlideData {
  element: HTMLElement;
  title: string;
}

/**
 * A zoomable picture carries `data-zoom`, `data-zoom-gallery` (pictures sharing it are browsed together),
 * `data-zoom-title` and `data-zoom-size` ('1270x1021', its real pixels, or a ratio like '16x10'),
 * plus `data-zoom-px` when that size is exact pixels however small.
 */
export function initZoom(root: HTMLElement) {
  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-zoom]');
    if (!el) return;
    e.preventDefault();
    open(el);
  });
  root.addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && el.matches('[data-zoom]')) {
      e.preventDefault();
      open(el);
    }
  });
}

/** Real pixel sizes are used as they are; ratios (and small artwork) are scaled up to MAX. */
function sizeOf(el: HTMLElement) {
  const [w, h] = (el.dataset.zoomSize ?? '1x1').split('x').map(Number);
  const vector = /\.svg($|\?)/.test(el.querySelector('img')?.getAttribute('src') ?? '');
  // Bitmaps with a known size (data-zoom-px), or big enough, open at their real pixels; vectors can go to MAX.
  if (!vector && ('zoomPx' in el.dataset || w >= 1000 || h >= 1000)) return { width: w, height: h };
  const k = MAX / Math.max(w, h);
  return { width: Math.round(w * k), height: Math.round(h * k) };
}

let current: PhotoSwipe | null = null;

async function open(target: HTMLElement) {
  if (current) return;
  const [{ default: PhotoSwipeCtor }] = await Promise.all([import('photoswipe'), import('photoswipe/style.css')]);

  const key = target.dataset.zoomGallery ?? '';
  const items = [...document.querySelectorAll<HTMLElement>(`[data-zoom-gallery="${CSS.escape(key)}"]`)];
  // A pile (data-zoom-stack) opens as one slide per picture in it.
  const dataSource: ZoomSlide[] = items.flatMap((el) => {
    const img = el.querySelector('img')!;
    const base = { ...sizeOf(el), title: el.dataset.zoomTitle ?? '', element: el };
    const stack = el.dataset.zoomStack?.split(' ');
    if (stack) return stack.map((src) => ({ ...base, src, msrc: src, alt: '' }));
    const src = img.currentSrc || img.src;
    return [{ ...base, src, msrc: src, alt: img.alt }];
  });
  // A pile opens at the picture on top of it (the last one drawn).
  const top = target.dataset.zoomStack ? target.querySelector('img:last-of-type')?.getAttribute('src') : null;
  const start = top
    ? dataSource.findIndex((d) => d.element === target && d.src === top)
    : dataSource.findIndex((d) => d.element === target);

  const pswp = new PhotoSwipeCtor({
    dataSource,
    index: Math.max(0, start),
    bgOpacity: 1,
    showAnimationDuration: 150,
    hideAnimationDuration: 150,
    zoomAnimationDuration: 150,
    closeOnVerticalDrag: true,
    loop: false,
    arrowPrev: false,
    arrowNext: false,
    close: false,
    zoom: false,
    counter: false,
  });
  current = pswp;

  // Growing out of (and shrinking back into) a pile: from the card showing that picture, or the top card.
  pswp.addFilter('thumbEl', (thumb, data) => {
    const el = (data as ZoomSlide).element;
    const card = el?.dataset.zoomStack
      ? el.querySelector<HTMLElement>(`img[src="${data.src}"]`) ?? el.querySelector<HTMLElement>('img:last-of-type')
      : null;
    return (card ?? thumb) as HTMLElement;
  });

  // The bottom bar: previous / counter / next, the project's title, and close.
  pswp.on('uiRegister', () => {
    pswp.ui?.registerElement({
      name: 'zoom-navbar',
      appendTo: 'root',
      className: 'zoom-navbar',
      isButton: false,
      onInit: (bar) => {
        const many = dataSource.length > 1;
        bar.innerHTML = `
          ${many ? `<div class="zoom-stepper">
            <button type="button" class="zoom-btn" data-act="prev" aria-label="Previous picture">${BACK_ICON}</button>
            <span class="zoom-count"></span>
            <button type="button" class="zoom-btn" data-act="next" aria-label="Next picture">${FORWARD_ICON}</button>
          </div>` : ''}
          <h2 class="zoom-title"></h2>
          <button type="button" class="zoom-btn zoom-close" data-act="close" aria-label="Close">${CLOSE_ICON}</button>`;
        const prev = bar.querySelector<HTMLButtonElement>('[data-act="prev"]');
        const next = bar.querySelector<HTMLButtonElement>('[data-act="next"]');
        const count = bar.querySelector<HTMLElement>('.zoom-count');
        const title = bar.querySelector<HTMLElement>('.zoom-title')!;
        bar.addEventListener('click', (e) => {
          const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
          if (act === 'prev') pswp.prev();
          else if (act === 'next') pswp.next();
          else if (act === 'close') pswp.close();
        });
        const render = () => {
          const i = pswp.currIndex;
          if (prev) prev.disabled = i === 0;
          if (next) next.disabled = i === dataSource.length - 1;
          if (count) count.textContent = `${i + 1} / ${dataSource.length}`;
          title.textContent = (pswp.currSlide?.data as ZoomSlide | undefined)?.title ?? '';
        };
        pswp.on('change', render);
        render();
      },
    });
  });

  // Browsing in the viewer keeps the page following along, so closing lands on the picture last seen.
  let opened = false;
  pswp.on('openingAnimationEnd', () => (opened = true));
  pswp.on('change', () => {
    if (!opened) return; // not while it's still growing out of the clicked picture
    const el = (pswp.currSlide?.data as ZoomSlide | undefined)?.element;
    el?.scrollIntoView({ block: 'center', behavior: 'auto' });
  });
  pswp.on('destroy', () => {
    const el = (pswp.currSlide?.data as ZoomSlide | undefined)?.element;
    current = null;
    el?.focus({ preventScroll: true });
  });

  pswp.init();
}
