// Placeholder pictures, generated as small SVGs so the page needs no image files yet.
// Each picture is seeded, so the same seed always gives the same image.

const PALETTES = [
  ['#e9e4da', '#c9b8a0', '#8a9a8c', '#2f3a35'],
  ['#dfe4ea', '#9fb3c8', '#e8b4a0', '#2b2d42'],
  ['#f1e6d8', '#e07a5f', '#3d405b', '#81b29a'],
  ['#e8e8e3', '#b5b2a8', '#5f6b73', '#d4a373'],
  ['#ece9f1', '#b8a9d9', '#f2c6b4', '#3c3550'],
  ['#dde5dc', '#7d9a7a', '#e9d8a6', '#33443a'],
  ['#f3efe7', '#1f1f1f', '#d9d2c3', '#c4553a'],
];

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Style = 'blob' | 'geo' | 'arch' | 'stripes';
const STYLES: Style[] = ['blob', 'geo', 'arch', 'stripes'];

/** A picture as a data URI. `w`/`h` only set the aspect ratio; it's a vector and scales cleanly. */
export function art(seed: number, w = 400, h = 300, style?: Style): string {
  const r = rng(seed * 7919 + 13);
  const [bg, a, b, c] = PALETTES[Math.floor(r() * PALETTES.length)];
  const s = style ?? STYLES[Math.floor(r() * STYLES.length)];
  const m = Math.min(w, h);
  let body = '';

  if (s === 'blob') {
    const blur = (m * 0.09).toFixed(1);
    body += `<defs><filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/><g filter="url(#f)">`;
    for (const col of [a, b, c]) {
      body += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(m * (0.22 + r() * 0.3)).toFixed(0)}" fill="${col}" opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>`;
    }
    body += '</g>';
  } else if (s === 'geo') {
    body += `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    body += `<circle cx="${(w * (0.3 + r() * 0.4)).toFixed(0)}" cy="${(h * (0.3 + r() * 0.4)).toFixed(0)}" r="${(m * (0.25 + r() * 0.15)).toFixed(0)}" fill="${c}"/>`;
    const rw = m * (0.3 + r() * 0.3);
    body += `<rect x="${(r() * (w - rw)).toFixed(0)}" y="${(r() * (h - rw)).toFixed(0)}" width="${rw.toFixed(0)}" height="${(rw * 0.6).toFixed(0)}" fill="${b}" transform="rotate(${(r() * 40 - 20).toFixed(0)} ${w / 2} ${h / 2})"/>`;
    const hr = m * (0.18 + r() * 0.12);
    body += `<path d="M ${w * 0.1} ${h} a ${hr} ${hr} 0 0 1 ${hr * 2} 0 z" fill="${a}"/>`;
    body += `<line x1="0" y1="${(h * (0.2 + r() * 0.6)).toFixed(0)}" x2="${w}" y2="${(h * (0.2 + r() * 0.6)).toFixed(0)}" stroke="${c}" stroke-width="${(m * 0.01).toFixed(1)}"/>`;
  } else if (s === 'arch') {
    body += `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    const n = 3 + Math.floor(r() * 2);
    const aw = w / (n + 1);
    [a, b, c, a, b].slice(0, n).forEach((col, i) => {
      const x = aw * 0.5 + i * aw * 1.05;
      const top = h * (0.25 + r() * 0.35);
      body += `<path d="M ${x} ${h} V ${top + aw / 2} a ${aw / 2} ${aw / 2} 0 0 1 ${aw} 0 V ${h} z" fill="${col}"/>`;
    });
  } else {
    body += `<defs><pattern id="p" width="${(m * 0.08).toFixed(0)}" height="${(m * 0.08).toFixed(0)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${(30 + r() * 30).toFixed(0)})">
      <rect width="${(m * 0.04).toFixed(0)}" height="${(m * 0.08).toFixed(0)}" fill="${a}"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="${bg}"/><rect width="${w}" height="${h}" fill="url(#p)" opacity="0.7"/>`;
    body += `<circle cx="${(w * (0.35 + r() * 0.3)).toFixed(0)}" cy="${(h * (0.35 + r() * 0.3)).toFixed(0)}" r="${(m * 0.28).toFixed(0)}" fill="${c}"/>`;
    body += `<circle cx="${(w * (0.2 + r() * 0.6)).toFixed(0)}" cy="${(h * (0.2 + r() * 0.6)).toFixed(0)}" r="${(m * 0.1).toFixed(0)}" fill="${b}"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
