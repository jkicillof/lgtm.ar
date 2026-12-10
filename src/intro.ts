// The intro: "lgtm" with its dictionary entry and a paragraph under it, framed by measured hairlines.
import { scramble } from './scramble';

/** The stage's hairlines and text. `body` is the paragraph(s) under the headline. */
export const introHtml = (body: string) => `
      <div class="hairlines" aria-hidden="true">
        <!-- Placed around the text by layoutIntro(), so they never cross it. -->
        <i class="h top"></i>
        <i class="h dashed bottom"></i>
        <i class="v dashed left"></i>
        <i class="v right"></i>
        <i class="v dashed tick"></i>
      </div>
      <div class="intro">
        <div class="phrase">
          <h1>lgtm</h1>
          <p class="entry">
            <span class="pron" aria-hidden="true">/ˌɛl dʒiː tiː ˈɛm/ <i>abbr.</i></span>
            <span class="sense"><span class="n">1.</span> <span class="def">looks good to me</span></span>
          </p>
        </div>
        <div class="bio">${body}</div>
      </div>`;

/** Lays out the intro inside `stage` (after the markup is in) and starts the cycling senses. */
export function initIntro(stage: HTMLElement) {
  // ---------- intro layout: glyph-accurate alignment and hairlines ----------
  // CSS boxes don't match where letters are actually drawn (side bearings, ascenders, the g's tail),
  // so the headline's real ink is measured on a canvas and mapped back onto the page.
  const phrase = stage.querySelector<HTMLElement>('.phrase')!;
  const bio = stage.querySelector<HTMLElement>('.bio')!;
  const intro = stage.querySelector<HTMLElement>('.intro')!;
  const measureCtx = document.createElement('canvas').getContext('2d')!;
  function layoutIntro() {
    const node = phrase.querySelector('h1')!.firstChild;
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
    // The scroll hint rests centred between the bottom line and the screen's edge. Where that's too tight,
    // the arrow moves beside the words; where even that doesn't fit, the line comes up a little (never
    // closer than 12px to the text). Only on a screen too short for even that does the line give way.
    let lineY = bottom + gap;
    const hint = stage.querySelector<HTMLElement>('.hint');
    if (hint) {
      hint.classList.remove('is-row');
      hint.style.top = '';
      if (lineY < vh - 8) {
        const room = () => vh - lineY - hint.offsetHeight; // free space around the hint's box (its padding is a margin of its own)
        if (room() < 8) hint.classList.add('is-row');
        if (room() < 8) lineY = Math.max(bottom + 12, vh - hint.offsetHeight - 8);
        if (room() >= 8) hint.style.top = `${(lineY + room() / 2).toFixed(1)}px`;
        else { hint.classList.remove('is-row'); lineY = vh; }
      }
    }
    set('bottom', { top: `${lineY}px`, display: lineY < vh - 8 ? '' : 'none' }, vw);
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
    'lovely gutters, try mobile',
    'lean, grounded, tested, maintainable',
    'let’s gamble, try merging',
    'lonely giraffe tickled me',
  ];
  const entry = stage.querySelector<HTMLElement>('.entry')!;
  const senseN = entry.querySelector<HTMLElement>('.n')!;
  const senseDef = entry.querySelector<HTMLElement>('.def')!;
  let sense = 0;
  function nextSense() {
    sense = (sense + 1) % SENSES.length;
    senseN.textContent = `${sense + 1}.`;
    scramble(senseDef, SENSES[sense]);
  }
  // They cycle on their own until the first click; from then on each click shows the next and the
  // cycling stays stopped (a way to pause it). With reduced motion they don't cycle at all.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let senseTimer = calm ? 0 : setInterval(nextSense, 4200);
  entry.addEventListener('click', () => {
    clearInterval(senseTimer);
    nextSense();
  });
}
