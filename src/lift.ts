// A card picked off the table: it rises toward the viewer, growing and tilting as it comes, and
// settles in the middle of the screen with a little wobble. Behind it the page blurs and goes inert
// (it's a modal dialog). Under it, a link to the case it comes from (if it has one)
// and a close button. Closing puts it back down where it was.
import type { Table } from './table';

const OPEN_S = 0.7; // how long the rise takes
const SETTLE_S = 1.6; // until the wobble has died out
const CLOSE_S = 0.45;
const MAX_SCALE = 2.75;
const GAP = 12; // px between the card and the buttons
const MARGIN = 24; // px kept clear around it all

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2);
/** The same angle, turned to lie within half a turn of upright. */
const upright = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/**
 * Lifts the table's cards when they're clicked or tapped. `labelOf` names the case a card comes from
 * (none, no button); `go` takes the reader there.
 */
export function initLift(table: Table, labelOf: (target: string) => string | undefined, go: (target: string) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  table.onPick = (el) => {
    if (!busy) lift(el);
  };

  function lift(el: HTMLElement) {
    const from = table.lift(el);
    if (!from) return;
    busy = true;
    const target = el.dataset.target;
    const label = target ? labelOf(target) : undefined;

    const dlg = document.createElement('dialog');
    dlg.className = 'lift';
    dlg.tabIndex = -1; // focused itself on opening, not its first button (no ring on a button nobody chose)
    dlg.setAttribute('aria-label', label ?? 'Card');
    dlg.innerHTML = `<div class="lift-veil"></div><div class="lift-card"></div>
      <div class="lift-actions">
        ${label ? '<button type="button" class="lift-go"></button>' : ''}
        <button type="button" class="lift-close">Close</button>
      </div>`;
    const holder = dlg.querySelector<HTMLElement>('.lift-card')!;
    const actions = dlg.querySelector<HTMLElement>('.lift-actions')!;
    const goBtn = dlg.querySelector<HTMLElement>('.lift-go');
    if (goBtn && label) goBtn.textContent = `Go to ${label}`;
    const card = el.cloneNode(true) as HTMLElement;
    card.removeAttribute('style');
    card.style.width = `${from.w}px`;
    card.style.height = `${from.h}px`;
    holder.appendChild(card);
    document.body.appendChild(dlg);
    dlg.showModal();
    dlg.focus();

    // As big as fits above the buttons, the two centred together on the screen.
    const vw = dlg.clientWidth, vh = dlg.clientHeight;
    const ah = actions.offsetHeight;
    const S = Math.max(1, Math.min(MAX_SCALE, (vw - 2 * MARGIN) / from.w, (vh - 2 * MARGIN - GAP - ah) / from.h));
    const W = from.w * S, H = from.h * S;
    const top = (vh - (H + GAP + ah)) / 2;
    const to = { x: vw / 2, y: top + H / 2 };
    // Laid out at full size (the text and pictures are drawn sharp at the end), shrunk to start.
    card.style.zoom = String(S);
    holder.style.width = `${W}px`;
    holder.style.height = `${H}px`;
    actions.style.top = `${top + H + GAP}px`;

    // It tips as it comes up, toward where it's heading, then rocks to a stop.
    const tx = calm ? 0 : clamp(((to.y - from.y) / vh) * -40, -22, 22) + 8;
    const ty = calm ? 0 : clamp(((to.x - from.x) / vw) * 40, -22, 22);
    const a0 = upright(from.a);

    const draw = (x: number, y: number, a: number, k: number, rx: number, ry: number, lifted: number) => {
      holder.style.transform =
        `translate3d(${(x - W / 2).toFixed(1)}px, ${(y - H / 2).toFixed(1)}px, 0) rotate(${a.toFixed(4)}rad) ` +
        `perspective(1400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${k.toFixed(4)})`;
      // On the table it wears the table's own shadow (so the swap back to the real card is seamless); lifted,
      // a wider and softer one fades in on top. In the card's own px, so divided by its zoom.
      const px = (v: number) => `${(v / S).toFixed(2)}px`;
      card.style.boxShadow = lifted > 0.001
        ? `var(--rest-shadow), 0 ${px(lifted * 10)} ${px(lifted * 18)} rgba(0,0,0,${(lifted * 0.08).toFixed(3)}), ` +
          `0 ${px(lifted * 40)} ${px(lifted * 60)} ${px(-10)} rgba(0,0,0,${(lifted * 0.18).toFixed(3)})`
        : '';
    };

    let state = { x: from.x, y: from.y, a: a0, k: 1 / S, rx: 0, ry: 0, lifted: 0 };
    let raf = 0;
    const t0 = performance.now();
    const rise = (now: number) => {
      const t = (now - t0) / 1000;
      const e = calm ? 1 : easeOut(clamp(t / OPEN_S));
      const wob = (1 - Math.exp(-t / 0.05)) * Math.exp(-t / 0.3) * Math.cos(2 * Math.PI * 1.3 * t);
      state = { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e), a: lerp(a0, 0, e), k: lerp(1 / S, 1, e), rx: tx * wob, ry: ty * wob, lifted: e };
      draw(state.x, state.y, state.a, state.k, state.rx, state.ry, state.lifted);
      if (t < (calm ? 0 : SETTLE_S)) raf = requestAnimationFrame(rise);
    };
    draw(state.x, state.y, state.a, state.k, 0, 0, 0);
    raf = requestAnimationFrame(rise);
    requestAnimationFrame(() => dlg.classList.add('is-open'));

    // The page behind stays put while the card is up.
    const still = (e: Event) => e.preventDefault();
    dlg.addEventListener('wheel', still, { passive: false });
    dlg.addEventListener('touchmove', still, { passive: false });
    dlg.addEventListener('keydown', (e) => {
      const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
      if (keys.includes(e.key) || (e.key === ' ' && !(e.target as HTMLElement).closest('button'))) e.preventDefault();
    });

    let closing = false;
    const finish = () => {
      cancelAnimationFrame(raf);
      table.drop(el);
      dlg.close();
      dlg.remove();
      busy = false;
    };
    /** Back down onto the table, where the card still lies. */
    const close = () => {
      if (closing) return;
      closing = true;
      cancelAnimationFrame(raf);
      dlg.classList.remove('is-open');
      const s0 = state;
      const t1 = performance.now();
      const fall = (now: number) => {
        const t = calm ? 1 : clamp((now - t1) / 1000 / CLOSE_S);
        const e = easeInOut(t);
        const p = table.pose(el) ?? from;
        const a1 = s0.a + upright(p.a - s0.a);
        const tip = Math.sin(Math.PI * e) * 0.5;
        draw(lerp(s0.x, p.x, e), lerp(s0.y, p.y, e), lerp(s0.a, a1, e), lerp(s0.k, 1 / S, e),
          lerp(s0.rx, 0, e) + tx * tip, lerp(s0.ry, 0, e) - ty * tip, s0.lifted * (1 - e));
        if (t < 1) raf = requestAnimationFrame(fall);
        else finish();
      };
      raf = requestAnimationFrame(fall);
    };

    dlg.addEventListener('cancel', (e) => {
      e.preventDefault(); // Escape: our own way down, not the dialog's instant one
      close();
    });
    dlg.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.lift-close') || t === dlg || t.classList.contains('lift-veil')) close();
    });
    goBtn?.addEventListener('click', () => {
      // Straight to the case: the card goes back as the page moves off, and the dialog fades away.
      closing = true;
      dlg.classList.remove('is-open');
      dlg.classList.add('is-leaving');
      cancelAnimationFrame(raf);
      table.drop(el);
      go(target!);
      setTimeout(() => { dlg.close(); dlg.remove(); busy = false; }, 250);
    });
  }
}
