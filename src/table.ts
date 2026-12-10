// The table: a top view of cards dropped onto a desk.
// Each card falls toward the viewer's table (big and blurry-shadowed, shrinking as it lands), then
// becomes a 2D rigid body (matter-js, no gravity: it's a tabletop) that slides, spins and jostles.
// Moving the mouse brushes the cards around. Scrolling sweeps them off the table.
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
  private pointer: { x: number; y: number } | null = null;
  private vw = 0;
  private vh = 0;
  /** A card being dragged by a finger, and where on the card it was picked up. */
  private drag: { it: Item; ox: number; oy: number } | null = null;
  private topZ = 0;

  /** Called with a card's element when it's clicked or tapped (not dragged). */
  onPick: ((el: HTMLElement) => void) | null = null;
  /** Called whenever a hand actually moves a card: brushed by the mouse or dragged by a finger. */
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
    addEventListener('pointermove', (e) => this.brush(e));
    addEventListener('pointerleave', () => (this.pointer = null));
    // Touch: a finger on a card picks it up and drags it (and flings it on release);
    // a finger on the bare table scrolls the page as usual.
    stage.addEventListener('touchstart', (e) => this.touchStart(e), { passive: false });
    stage.addEventListener('touchmove', (e) => this.touchMove(e), { passive: false });
    stage.addEventListener('touchend', (e) => this.touchEnd(e));
    // A click on a card (the cards themselves let the pointer through, so it's found by position).
    stage.addEventListener('click', (e) => {
      if (this.progress > 0.02 || (e.target as HTMLElement).closest('a, button, .hint')) return;
      const it = this.hitsAt(...this.xy(e), 0)[0];
      if (it) this.onPick?.(it.el);
    });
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

  private touchEnd(e: TouchEvent) {
    const t = e.changedTouches[0];
    // Barely moved and quickly let go: a tap, which picks the card instead of dragging it.
    if (this.drag && this.tap && t && Math.hypot(t.clientX - this.tap.x, t.clientY - this.tap.y) < 10 && e.timeStamp - this.tap.t < 350) {
      this.onPick?.(this.drag.it.el);
    }
    this.drag = null;
    this.tap = null;
  }

  private touchStart(e: TouchEvent) {
    if (e.touches.length !== 1 || this.progress > 0.02) return;
    if ((e.target as HTMLElement).closest('.hint')) return; // a tap on the scroll hint is for the hint
    const { x, y } = this.local(e.touches[0]);
    const it = this.hitsAt(x, y, 0)[0];
    if (!it?.body) return;
    e.preventDefault(); // this touch moves the card, not the page
    this.tap = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp };
    const p = it.body.position;
    this.drag = { it, ox: p.x - x, oy: p.y - y };
    // The picked-up card comes to the top of the pile.
    it.z = ++this.topZ;
    it.el.style.zIndex = String(it.z);
  }

  private touchMove(e: TouchEvent) {
    if (!this.drag) return;
    e.preventDefault();
    const { it, ox, oy } = this.drag;
    const b = it.body!;
    const { x, y } = this.local(e.touches[0]);
    const tx = clamp(x + ox, 0, this.vw), ty = clamp(y + oy, 0, this.vh);
    const vx = tx - b.position.x, vy = ty - b.position.y;
    Body.setPosition(b, { x: tx, y: ty });
    this.onPlay?.();
    // Carry the finger's speed, so the card shoves the ones it hits and keeps sliding when let go.
    Body.setVelocity(b, { x: clamp(vx, -40, 40), y: clamp(vy, -40, 40) });
  }

  /** The pointer brushes across the cards it touches, topmost ones most. */
  private brush(e: PointerEvent) {
    if (e.pointerType === 'touch') return; // on touch screens a drag is a scroll
    // Only the table itself brushes: over anything laid on top of it (the section index) the cards stay put.
    if (!this.stage.contains(e.target as Node)) { this.pointer = null; return; }
    const r = this.stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const prev = this.pointer;
    this.pointer = { x, y };
    // A hand over a card that leads somewhere.
    const top = this.progress > 0.02 ? undefined : this.hitsAt(x, y, 0)[0];
    this.stage.style.cursor = top?.el.dataset.target ? 'pointer' : '';
    if (!prev || this.progress > 0.02) return;
    const dx = x - prev.x;
    const dy = y - prev.y;
    if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
    const hits = this.hitsAt(x, y, 6);
    if (hits.length) this.onPlay?.();
    hits.forEach((it, k) => {
      const b = it.body!;
      const f = 0.38 * Math.pow(0.45, k);
      let vx = b.velocity.x + dx * f;
      let vy = b.velocity.y + dy * f;
      const sp = Math.hypot(vx, vy);
      if (sp > 26) { vx *= 26 / sp; vy *= 26 / sp; }
      Body.setVelocity(b, { x: vx, y: vy });
      // Brushing off-centre spins the card.
      const rx = x - b.position.x;
      const ry = y - b.position.y;
      Body.setAngularVelocity(b, clamp(b.angularVelocity + ((rx * dy - ry * dx) / (it.w * it.h)) * 0.5 * f, -0.25, 0.25));
    });
  }

  update(now = performance.now()) {
    const dt = Math.min(now - this.last, 100);
    this.last = now;
    this.acc += dt;
    while (this.acc >= STEP) {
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
