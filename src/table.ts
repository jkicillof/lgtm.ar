// The table: a top view of cards dropped onto a desk.
// Each card falls toward the viewer's table (big and blurry-shadowed, shrinking as it lands), then
// becomes a 2D rigid body (matter-js, no gravity: it's a tabletop) that slides, spins and jostles.
// A mouse or a finger grabs a card and drags it (and throws it, let go mid-move); a click or a tap
// lifts it. Scrolling sweeps them off the table.
import Matter from 'matter-js';

const { Engine, Bodies, Body, Composite } = Matter;

const FALL_MS = 560;
const STEP = 1000 / 60;
const IMPACT_TILT = 0.35; // share of the starting tilt left when the card hits the table
const BOUNCE_S = 0.7; // how long the landing wobble lasts
const OVERHANG = 50; // how far (px) a card may hang off the screen's edge
const PERSPECTIVE = 900; // px

interface Item {
  el: HTMLElement;
  w: number;
  h: number;
  phase: 0 | 1 | 2; // waiting, falling, landed
  t0: number;
  tx: number; ty: number; ta: number; // landing pose
  fx: number; fy: number; fa: number; // where the fall starts (slightly off, so it drifts in)
  body: Matter.Body | null;
  z: number;
  out: number; // how far it flies when swept away (multiplier)
  spin: number; // extra spin while swept away
  tiltX: number; tiltY: number; // 3D tilt (deg) at the start of the fall
  landT: number; // when it hit the table (ms), for the bounce
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeIn = (t: number) => t * t;

export class Table {
  private engine = Matter.Engine.create({ gravity: { x: 0, y: 0, scale: 0 } });
  private items: Item[] = [];
  private walls: Matter.Body[] = [];
  private acc = 0;
  private last = performance.now();
  private progress = 0;
  private vw = 0;
  private vh = 0;
  /**
   * A card being held: where on the card it was picked up, where the hand wants it (each physics step
   * steers it there), the hand's recent positions (for the speed of a throw), and its own mass and
   * inertia, put back when it's let go.
   */
  private drag: {
    it: Item; ox: number; oy: number; tx: number; ty: number;
    trail: { x: number; y: number; t: number }[]; mass: number; inertia: number;
  } | null = null;
  /** A mouse drag just ended over the table: the click that follows it isn't for what lies under the card. */
  private swallow = false;
  private topZ = 0;

  /** Called with a card's element when it's clicked or tapped (not dragged). */
  onPick: ((el: HTMLElement) => void) | null = null;
  /** Called whenever a hand actually moves a card: dragged by the mouse or a finger. */
  onPlay: (() => void) | null = null;
  /** Where and when a finger came down on a card, to tell a tap from a drag. */
  private tap: { x: number; y: number; t: number } | null = null;

  constructor(
    private stage: HTMLElement,
    els: { el: HTMLElement; w: number; h: number }[],
    private rand: () => number,
    calm: boolean,
  ) {
    this.measure();
    const start = performance.now() + (calm ? 0 : 750);
    // The intro's own content (the wordmark and the bio, not the full-width box around them) and
    // the scroll hint at the bottom, with a little room around it, in stage coordinates: cards keep
    // off them, almost always.
    const sr = stage.getBoundingClientRect();
    const boxes = [...stage.querySelectorAll<HTMLElement>('.intro > *, .hint')]
      .map((e) => ({ r: e.getBoundingClientRect(), hint: e.matches('.hint') }))
      .filter(({ r }) => r.width > 0)
      .map(({ r, hint }) => {
        const pad = hint ? 24 : 0;
        // The hint is small, so covering it counts extra: even a corner over it is a bad spot.
        return { l: r.left - sr.left - pad, r: r.right - sr.left + pad, t: r.top - sr.top - pad, b: r.bottom - sr.top + pad, k: hint ? 4 : 1 };
      });
    /** How much of a card at (x, y) would lie over the intro's content, 0..1. */
    const cover = (x: number, y: number, w: number, h: number) =>
      boxes.reduce((a, box) => {
        const ox = Math.max(0, Math.min(x + w / 2, box.r) - Math.max(x - w / 2, box.l));
        const oy = Math.max(0, Math.min(y + h / 2, box.b) - Math.max(y - h / 2, box.t));
        return a + ((ox * oy) / (w * h)) * box.k;
      }, 0);
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    els.forEach(({ el, w, h }, i) => {
      // Cards land around the edges and sides, and may hang a little off the screen. Each one
      // takes, out of a couple of dozen spots, the one that covers the intro least and sits
      // nearest an edge; now and then one lands wherever it falls.
      const ov = Math.min(Math.min(w, h) * 0.3, OVERHANG);
      const pick = () => [
        w / 2 - ov + rand() * (this.vw - w + 2 * ov),
        h / 2 - ov + rand() * (this.vh - h + 2 * ov),
      ];
      // Cards shove each other once they land, so a spot on top of another card's collision box
      // would end up pushed somewhere else (often onto the intro): keep clear of those too.
      const crowd = (x: number, y: number) =>
        placed.reduce((a, p) => {
          const ox = Math.max(0, Math.min(x + w * 0.3, p.x + p.w * 0.3) - Math.max(x - w * 0.3, p.x - p.w * 0.3));
          const oy = Math.max(0, Math.min(y + h * 0.3, p.y + p.h * 0.3) - Math.max(y - h * 0.3, p.y - p.h * 0.3));
          return a + (ox * oy) / (w * h * 0.36);
        }, 0);
      const score = (x: number, y: number) => {
        const edge = Math.min(Math.min(x, this.vw - x) / (this.vw / 2), Math.min(y, this.vh - y) / (this.vh / 2));
        // The intro check uses a bigger card, to leave room for its tilt. Piling onto another card
        // is far better than landing on the text.
        return cover(x, y, w * 1.15, h * 1.15) * 12 + crowd(x, y) + Math.max(0, edge) * 0.6;
      };
      let [tx, ty] = pick();
      if (rand() > 0.03) {
        let best = score(tx, ty);
        for (let k = 0; k < 48; k++) {
          const [x, y] = pick();
          const c = score(x, y);
          if (c < best) { best = c; tx = x; ty = y; }
        }
      }
      placed.push({ x: tx, y: ty, w, h });
      const ta = (rand() - 0.5) * 0.9;
      const item: Item = {
        el, w, h, phase: 0, t0: start + i * (65 + rand() * 45),
        tx, ty, ta,
        fx: tx + (rand() - 0.5) * 160, fy: ty - 60 - rand() * 120, fa: ta + (rand() - 0.5) * 1.6,
        body: null, z: i + 1, out: 0.9 + rand() * 0.6, spin: (rand() - 0.5) * 2.4,
        tiltX: (rand() - 0.5) * 70, tiltY: (rand() - 0.5) * 70, landT: -1e9,
      };
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.zIndex = String(item.z);
      el.style.opacity = '0';
      this.items.push(item);
      if (calm) this.land(item, false);
    });
    this.buildWalls();
    addEventListener('resize', () => { this.measure(); this.buildWalls(); });
    addEventListener('pointermove', (e) => this.hover(e));
    // Mouse (and pen): the same as a finger, a press on a card picks it up, a quick click lifts it.
    stage.addEventListener('pointerdown', (e) => this.pointerDown(e));
    stage.addEventListener('pointermove', (e) => this.pointerMove(e));
    stage.addEventListener('pointerup', (e) => this.pointerUp(e));
    stage.addEventListener('pointercancel', () => this.release(0));
    // While a card is held, nothing under it starts a selection or a native drag (which would cancel the pointer).
    stage.addEventListener('mousedown', (e) => { if (this.drag) e.preventDefault(); });
    stage.addEventListener('dragstart', (e) => { if (this.drag) e.preventDefault(); });
    // Touch: a finger on a card picks it up and drags it (and flings it on release);
    // a finger on the bare table scrolls the page as usual.
    stage.addEventListener('touchstart', (e) => this.touchStart(e), { passive: false });
    stage.addEventListener('touchmove', (e) => this.touchMove(e), { passive: false });
    stage.addEventListener('touchend', (e) => this.touchEnd(e));
    // The click after a drag or a lift belonged to the card, not to the text lying under it.
    stage.addEventListener('click', (e) => {
      if (!this.swallow) return;
      this.swallow = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    stage.addEventListener('touchcancel', () => (this.drag = null));
    this.topZ = this.items.length;
  }

  /** 0 = resting on the table, 1 = all swept off-screen. */
  setProgress(p: number) { this.progress = clamp(p); }

  private measure() {
    this.vw = this.stage.clientWidth;
    this.vh = this.stage.clientHeight;
  }

  /** Invisible walls just outside the view keep the cards (nearly) on the table. */
  private buildWalls() {
    Composite.remove(this.engine.world, this.walls);
    const T = 400;
    const { vw, vh } = this;
    const opts = { isStatic: true, restitution: 0.3, friction: 0.2 };
    // A little outside the view, so a card can hang off the edge.
    const M = 0; // the collision box is 60% of the card, so a card can still hang ~20% off the edge
    this.walls = [
      Bodies.rectangle(vw / 2, -M - T / 2, vw + 2 * T, T, opts),
      Bodies.rectangle(vw / 2, vh + M + T / 2, vw + 2 * T, T, opts),
      Bodies.rectangle(-M - T / 2, vh / 2, T, vh + 2 * T, opts),
      Bodies.rectangle(vw + M + T / 2, vh / 2, T, vh + 2 * T, opts),
    ];
    Composite.add(this.engine.world, this.walls);
    // Anything that ended up outside after a resize is put back on the table.
    for (const it of this.items) {
      if (!it.body) continue;
      const p = it.body.position;
      if (p.x < 0 || p.x > vw || p.y < 0 || p.y > vh) Body.setPosition(it.body, { x: clamp(p.x, 40, vw - 40), y: clamp(p.y, 40, vh - 40) });
    }
  }

  private land(it: Item, kick: boolean) {
    it.phase = 2;
    it.landT = kick ? performance.now() : -1e9;
    // The collision box is smaller than the card, so cards overlap like a real pile but still shove each other.
    const body = Bodies.rectangle(it.tx, it.ty, it.w * 0.6, it.h * 0.6, {
      chamfer: { radius: 10 }, frictionAir: 0.05, friction: 0.25, restitution: 0.25, density: 0.0018,
    });
    Body.setAngle(body, it.ta);
    if (kick) {
      // It skids on outward, away from the middle of the table (where the intro is), never onto it.
      const a = Math.atan2(it.ty - this.vh / 2, it.tx - this.vw / 2) + (this.rand() - 0.5) * 1.2;
      const v = 1 + this.rand() * 3;
      Body.setVelocity(body, { x: Math.cos(a) * v, y: Math.sin(a) * v });
      Body.setAngularVelocity(body, (this.rand() - 0.5) * 0.08);
      // The impact scatters whatever is already lying nearby.
      const R = Math.max(it.w, it.h) * 1.2;
      for (const o of this.items) {
        if (!o.body) continue;
        const dx = o.body.position.x - it.tx;
        const dy = o.body.position.y - it.ty;
        const d = Math.hypot(dx, dy);
        if (d > R || d < 1) continue;
        const f = 1.4 * (1 - d / R);
        Body.setVelocity(o.body, { x: o.body.velocity.x + (dx / d) * f, y: o.body.velocity.y + (dy / d) * f });
        Body.setAngularVelocity(o.body, o.body.angularVelocity + (this.rand() - 0.5) * 0.03 * f);
      }
    }
    it.body = body;
    it.el.style.opacity = '1';
    it.el.style.boxShadow = '';
    it.el.style.filter = '';
    Composite.add(this.engine.world, body);
  }

  /** Cards lying under (x, y), within `pad` px of their edges, topmost first. */
  private hitsAt(x: number, y: number, pad: number) {
    return this.items
      .filter((it) => {
        if (!it.body) return false;
        const p = it.body.position;
        const c = Math.cos(-it.body.angle), s = Math.sin(-it.body.angle);
        const lx = (x - p.x) * c - (y - p.y) * s;
        const ly = (x - p.x) * s + (y - p.y) * c;
        return Math.abs(lx) < it.w / 2 + pad && Math.abs(ly) < it.h / 2 + pad;
      })
      .sort((a, b) => b.z - a.z);
  }

  private local(t: Touch) {
    const r = this.stage.getBoundingClientRect();
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  }

  private xy(e: { clientX: number; clientY: number }): [number, number] {
    const r = this.stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  /** The card under (x, y) is picked up: it comes to the top of the pile and follows the hand. */
  private grab(x: number, y: number, now: number) {
    if (this.progress > 0.02) return false;
    const it = this.hitsAt(x, y, 0)[0];
    if (!it?.body) return false;
    const b = it.body;
    const p = b.position;
    this.drag = { it, ox: p.x - x, oy: p.y - y, tx: p.x, ty: p.y, trail: [{ x: p.x, y: p.y, t: now }], mass: b.mass, inertia: b.inertia };
    // Held, it's heavy and keeps the angle it was picked up at: it shoves the cards it hits, but they
    // can't push it off the hand or turn it.
    Body.setMass(b, b.mass * 30);
    Body.setInertia(b, Infinity);
    Body.setAngularVelocity(b, 0);
    it.z = ++this.topZ;
    it.el.style.zIndex = String(it.z);
    return true;
  }

  /** The hand moved: the card is steered there on the next physics steps (see `update`). */
  private move(x: number, y: number, now: number) {
    const d = this.drag!;
    const tx = clamp(x + d.ox, 0, this.vw), ty = clamp(y + d.oy, 0, this.vh);
    if (tx === d.tx && ty === d.ty) return;
    d.tx = tx; d.ty = ty;
    d.trail.push({ x: tx, y: ty, t: now });
    while (d.trail.length > 2 && now - d.trail[0].t > 100) d.trail.shift();
    this.onPlay?.();
  }

  /** Let go: thrown at the hand's speed if it was still moving, dropped where it is if it had stopped. */
  private release(now: number) {
    const d = this.drag;
    const b = d?.it.body;
    if (d && b) {
      if (!b.isStatic) {
        Body.setPosition(b, { x: d.tx, y: d.ty }); // where the hand left it, even if no step got it there yet
        Body.setMass(b, d.mass); // light and free to turn again
        Body.setInertia(b, d.inertia);
      }
      const first = d.trail[0], last = d.trail[d.trail.length - 1];
      const dt = last.t - first.t;
      const v = now - last.t > 60 || dt <= 0 ? { x: 0, y: 0 }
        : { x: clamp(((last.x - first.x) / dt) * STEP, -40, 40), y: clamp(((last.y - first.y) / dt) * STEP, -40, 40) };
      Body.setVelocity(b, v);
      Body.setAngularVelocity(b, 0);
    }
    this.drag = null;
  }

  private touchEnd(e: TouchEvent) {
    const t = e.changedTouches[0];
    const it = this.drag?.it;
    // Barely moved and quickly let go: a tap, which lifts the card instead of dragging it.
    const tap = it && this.tap && t && Math.hypot(t.clientX - this.tap.x, t.clientY - this.tap.y) < 10 && e.timeStamp - this.tap.t < 350;
    this.release(e.timeStamp);
    this.tap = null;
    if (tap) this.onPick?.(it.el);
  }

  private touchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return;
    if ((e.target as HTMLElement).closest('.hint')) return; // a tap on the scroll hint is for the hint
    const { x, y } = this.local(e.touches[0]);
    if (!this.grab(x, y, e.timeStamp)) return;
    e.preventDefault(); // this touch moves the card, not the page
    this.tap = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp };
  }

  private touchMove(e: TouchEvent) {
    if (!this.drag) return;
    e.preventDefault();
    const { x, y } = this.local(e.touches[0]);
    this.move(x, y, e.timeStamp);
  }

  private pointerDown(e: PointerEvent) {
    if (e.pointerType === 'touch' || e.button !== 0) return; // fingers have their own handlers
    if ((e.target as HTMLElement).closest('a, button, .hint')) return;
    if (!this.grab(...this.xy(e), e.timeStamp)) return;
    e.preventDefault(); // no text selection under the card
    this.stage.setPointerCapture(e.pointerId);
    this.tap = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    this.stage.classList.add('is-grabbing');
  }

  private pointerMove(e: PointerEvent) {
    if (e.pointerType === 'touch' || !this.drag) return;
    this.move(...this.xy(e), e.timeStamp);
  }

  private pointerUp(e: PointerEvent) {
    if (e.pointerType === 'touch' || !this.drag) return;
    const it = this.drag.it;
    const tap = this.tap && Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) < 6 && e.timeStamp - this.tap.t < 350;
    this.release(e.timeStamp);
    this.tap = null;
    this.stage.classList.remove('is-grabbing');
    this.swallow = true;
    setTimeout(() => (this.swallow = false), 0);
    if (tap) this.onPick?.(it.el);
  }

  /** An open hand over a card that can be picked up. */
  private hover(e: PointerEvent) {
    if (e.pointerType === 'touch' || this.drag) return;
    const over = this.stage.contains(e.target as Node) && !(e.target as HTMLElement).closest('a, button, .hint') && this.progress <= 0.02;
    this.stage.classList.toggle('is-grab', over && this.hitsAt(...this.xy(e), 0).length > 0);
  }

  /** Picks a landed card up off the table, to be shown lifted elsewhere: it's hidden and held still. */
  lift(el: HTMLElement) {
    const it = this.items.find((x) => x.el === el && x.body);
    if (!it) return null;
    if (this.drag?.it === it) this.release(0);
    Body.setStatic(it.body!, true);
    it.el.style.visibility = 'hidden';
    return this.pose(el);
  }

  /** Where a card lies on screen: its centre in viewport px, its angle and its size. */
  pose(el: HTMLElement) {
    const it = this.items.find((x) => x.el === el && x.body);
    if (!it) return null;
    const r = this.stage.getBoundingClientRect();
    const b = it.body!;
    return { x: r.left + b.position.x, y: r.top + b.position.y, a: b.angle, w: it.w, h: it.h };
  }

  /** Puts a lifted card back where it was, on top of the pile. */
  drop(el: HTMLElement) {
    const it = this.items.find((x) => x.el === el && x.body);
    if (!it) return;
    Body.setStatic(it.body!, false);
    Body.setVelocity(it.body!, { x: 0, y: 0 });
    Body.setAngularVelocity(it.body!, 0);
    it.z = ++this.topZ;
    it.el.style.zIndex = String(it.z);
    it.el.style.visibility = '';
  }

  update(now = performance.now()) {
    const dt = Math.min(now - this.last, 100);
    this.last = now;
    this.acc += dt;
    while (this.acc >= STEP) {
      // A held card heads straight for the hand each step (its speed is what shoves the others).
      const d = this.drag;
      if (d?.it.body && !d.it.body.isStatic) {
        const b = d.it.body;
        Body.setVelocity(b, { x: clamp(d.tx - b.position.x, -60, 60), y: clamp(d.ty - b.position.y, -60, 60) });
        Body.setAngularVelocity(b, 0);
      }
      Engine.update(this.engine, STEP);
      this.acc -= STEP;
    }

    const { vw, vh } = this;
    const cx = vw / 2, cy = vh / 2;
    const away = Math.pow(this.progress, 1.2); // scroll pushes the cards off the table
    const slowest = Math.min(...this.items.map((it) => it.out));

    this.items.forEach((it) => {
      let x: number, y: number, a: number, s = 1, rx = 0, ry = 0;
      if (it.phase === 0 && now >= it.t0) it.phase = 1;
      if (it.phase === 0) return;
      if (it.phase === 1) {
        const t = clamp((now - it.t0) / FALL_MS);
        const e = easeIn(t); // accelerating, like a drop
        x = lerp(it.fx, it.tx, e);
        y = lerp(it.fy, it.ty, e);
        a = lerp(it.fa, it.ta, e);
        s = lerp(2.3, 1, e);
        // Tumbling on the way down; it's still a little tilted when it hits, so one edge lands first.
        rx = lerp(it.tiltX, it.tiltX * IMPACT_TILT, e);
        ry = lerp(it.tiltY, it.tiltY * IMPACT_TILT, e);
        const far = 1 - e; // high above the table: bigger, softer, further shadow
        it.el.style.opacity = String(clamp(t * 6));
        // High up, the shadow is wide, soft and far below; it tightens into a contact shadow on landing.
        it.el.style.boxShadow =
          `0 ${(1 + far * 20).toFixed(1)}px ${(1.5 + far * 30).toFixed(1)}px rgba(0,0,0,${(0.08 * e).toFixed(3)}), ` +
          `0 ${(10 + far * 60).toFixed(1)}px ${(22 + far * 80).toFixed(1)}px -10px rgba(0,0,0,${(0.12 + far * 0.04).toFixed(3)})`;
        // Depth of field: the table is in focus, so a card is blurred while it's still high above it.
        it.el.style.filter = far > 0.01 ? `blur(${(far * far * 10).toFixed(2)}px)` : '';
        if (t >= 1) this.land(it, true);
      } else {
        x = it.body!.position.x;
        y = it.body!.position.y;
        a = it.body!.angle;
        // The bounce: the card slaps flat, rocks back a little and settles (a damped wobble), with a tiny hop.
        const t = (now - it.landT) / 1000;
        if (t < BOUNCE_S) {
          const k = Math.exp(-t / 0.1) * Math.cos(2 * Math.PI * 5.5 * t);
          rx = it.tiltX * IMPACT_TILT * k;
          ry = it.tiltY * IMPACT_TILT * k;
          if (t < 0.17) s = 1 + 0.035 * Math.sin((Math.PI * t) / 0.17);
        }
      }

      if (away > 0) {
        // Swept outward, away from the centre.
        let dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 1) { dx = Math.cos(it.spin * 9); dy = Math.sin(it.spin * 9); } else { dx /= d; dy /= d; }
        // Each card flies just far enough to clear the screen, the quicker ones
        // (bigger `out`) leaving earlier and the slowest right at the end of the intro's scroll, so
        // the page starts moving the moment the table is clear, with no empty stretch in between.
        const r = Math.hypot(it.w, it.h) / 2;
        const ex = dx > 0.001 ? (vw + r - x) / dx : dx < -0.001 ? (x + r) / -dx : Infinity;
        const ey = dy > 0.001 ? (vh + r - y) / dy : dy < -0.001 ? (y + r) / -dy : Infinity;
        const gone = slowest / it.out; // when it's off the table: 1 for the slowest, earlier for the quicker ones
        const far = (Math.min(ex, ey) / gone) * away;
        x += dx * far;
        y += dy * far;
        a += away * it.spin;
      }
      const w = it.w, h = it.h;
      const tilt = rx || ry ? ` perspective(${PERSPECTIVE}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)` : '';
      it.el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0) rotate(${a.toFixed(4)}rad)${tilt} scale(${s.toFixed(3)})`;
    });
  }
}
