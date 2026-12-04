// Text "decode" swap: the new text resolves left to right, each letter flickering through random glyphs first.

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#%&*+=/<>_';
const FRAME_MS = 32;
const pick = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const esc = (c: string) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c);

const running = new WeakMap<HTMLElement, number>();

/** Swap `el`'s text to `next` with the decode effect. Glyphs still scrambling get the class `g`. */
export function scramble(el: HTMLElement, next: string, duration = 650) {
  clearInterval(running.get(el));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = next;
    return;
  }
  const from = (el.textContent ?? '').length;
  const frames = Math.max(1, Math.round(duration / FRAME_MS));
  let f = 0;
  const id = window.setInterval(() => {
    f++;
    const t = f / frames;
    // The line's length eases from the old text's to the new one's in the first third,
    // so it never balloons past (or collapses well short of) the phrase it settles on.
    const len = Math.round(from + (next.length - from) * Math.min(1, t * 3));
    const solid = Math.floor(t * next.length); // letters before this index are final
    let html = '';
    for (let j = 0; j < len; j++) {
      const ch = next[j] ?? ' ';
      if (j < solid || ch === ' ') html += esc(ch);
      else html += `<span class="g">${esc(pick())}</span>`;
    }
    el.innerHTML = html;
    if (f >= frames) {
      clearInterval(id);
      el.textContent = next;
    }
  }, FRAME_MS);
  running.set(el, id);
}
