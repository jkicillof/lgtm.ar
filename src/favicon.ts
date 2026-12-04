// The favicon spells lgtm one letter at a time. Browsers don't animate favicons on their own
// (GIFs only in Firefox, SVG animations not at all), so the icon is redrawn on a canvas, in Archivo,
// and swapped every so often. Safari ignores the swaps and keeps the static /favicon.png (lg/tm in a grid).
// With reduced motion it stays on the static icon too.

const LETTERS = ['l', 'g', 't', 'm'];
const STEP_MS = 1200;
const SIZE = 64;

/** One letter in Archivo on the paper colour, a rounded square, the letter's ink centred in it. */
export function drawLetter(letter: string, size = SIZE, rounded = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbfbfb';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, rounded ? size * 0.18 : 0); // square for iOS, which rounds it itself
  ctx.fill();
  ctx.fillStyle = '#161616';
  // Same size for every letter (so they read as one word cycling), fitted so the g, with its tail, fits.
  ctx.font = `600 ${size * 0.82}px 'Archivo Variable', Archivo, sans-serif`;
  const g = ctx.measureText('g');
  const l = ctx.measureText('l');
  const top = l.actualBoundingBoxAscent; // ascender height
  const bottom = g.actualBoundingBoxDescent; // descender depth
  // Snapped to the pixel grid below, so the letter stands right on the dashed line, no gap.
  const px = size / 16;
  const baseline = Math.round(((size - (top + bottom)) / 2 + top) / px) * px;
  const m = ctx.measureText(letter);
  const x = (size - (m.actualBoundingBoxLeft + m.actualBoundingBoxRight)) / 2 + m.actualBoundingBoxLeft;
  // The baseline, dashed like the page's hairlines. Drawn on a grid of size/16 (one pixel at 16px,
  // two on retina), so after the browser scales the icon down the dashes land on whole pixels and stay crisp.
  ctx.fillStyle = '#d2d2d2'; // --hair, the page's line colour
  for (let dx = px; dx < size; dx += px * 3) ctx.fillRect(dx, baseline, px * 2, px); // 2 on, 1 off, just under the baseline
  ctx.fillStyle = '#161616';
  ctx.fillText(letter, x, baseline);
  return c;
}

/**
 * The static icon: the whole word in a 2×2 grid, "lg" over "tm", as big as it fits.
 * Columns are as wide as their letters' ink (the narrow l/t column doesn't get half the square),
 * and the block is centred, so the left and right margins match.
 */
export function drawGrid(size = SIZE, rounded = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbfbfb';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, rounded ? size * 0.18 : 0);
  ctx.fill();
  ctx.fillStyle = '#161616';

  // Measure at a reference size, then scale the font so the block fills the square.
  const font = (px: number) => `600 ${px}px 'Archivo Variable', Archivo, sans-serif`;
  ctx.font = font(100);
  const ink = (ch: string) => {
    const m = ctx.measureText(ch);
    return { left: m.actualBoundingBoxLeft, width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
  };
  const asc = ctx.measureText('l').actualBoundingBoxAscent;
  const desc = ctx.measureText('g').actualBoundingBoxDescent;
  const tTop = ctx.measureText('t').actualBoundingBoxAscent;
  const mTop = ctx.measureText('m').actualBoundingBoxAscent; // x-height
  const col1 = Math.max(ink('l').width, ink('t').width);
  const col2 = Math.max(ink('g').width, ink('m').width);
  const gapX = 12, gapY = 8; // at 100px
  const blockW = col1 + gapX + col2;
  // The rows interlock: the g's tail drops into the room above the m (no ascender), and the l
  // (no descender) sits over the t's short ascender. So the line spacing is whichever column is tighter.
  const lead = Math.max(gapY + tTop, desc + gapY + mTop);
  const blockH = asc + lead; // row 2 has no descenders
  const pad = size * 0.08;
  const k = (size - 2 * pad) / Math.max(blockW, blockH);
  ctx.font = font(100 * k);

  const x0 = (size - blockW * k) / 2;
  const y0 = (size - blockH * k) / 2;
  const base1 = y0 + asc * k;
  const base2 = base1 + lead * k;
  // Centred in its column, or flush with the column's left edge (the g lines up with the m's stem).
  const put = (ch: string, colX: number, colW: number, baseline: number, left = false) => {
    const m = ctx.measureText(ch);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    ctx.fillText(ch, colX + (left ? 0 : (colW - w) / 2) + m.actualBoundingBoxLeft, baseline);
  };
  const c1 = x0, c2 = x0 + (col1 + gapX) * k;
  put('l', c1, col1 * k, base1);
  put('g', c2, col2 * k, base1, true);
  put('t', c1, col1 * k, base2);
  put('m', c2, col2 * k, base2, true);
  return c;
}

export async function initFavicon() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await document.fonts.load(`600 ${SIZE}px 'Archivo Variable'`);
  const frames = LETTERS.map((ch) => drawLetter(ch).toDataURL('image/png'));
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"][data-live]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.dataset.live = '';
    document.head.appendChild(link);
  }
  let i = 0;
  const show = () => { link!.href = frames[i]; i = (i + 1) % frames.length; };
  show();
  setInterval(show, STEP_MS);
}
