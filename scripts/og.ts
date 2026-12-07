// Link previews, kept up to date without anyone having to remember.
//
// - While `npm run dev` runs, every preview image whose inputs changed (a new or renamed main case,
//   a new kicker or cover, a change to scripts/og/render.html) is redrawn with the local Chrome into
//   public/og/, in the background. Commit those PNGs along with the case.
// - `npm run build` writes a page for each main case (dist/<case>/index.html, served as lgtm.ar/<case>)
//   with that case's own title, description and preview, and stamps every preview URL with its
//   version, so LinkedIn and others fetch the new picture when it changes.
// Small projects get no page of their own.
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import type { Project } from '../src/content';

const SITE = 'https://lgtm.ar';
const OUT = 'public/og';
const MANIFEST = `${OUT}/manifest.json`;
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const HOME = 'home';

type Manifest = Record<string, string>;
const readManifest = (root: string): Manifest => {
  try { return JSON.parse(readFileSync(join(root, MANIFEST), 'utf8')); } catch { return {}; }
};
const hash = (...parts: (string | Buffer)[]) => {
  const h = createHash('sha1');
  parts.forEach((p) => h.update(p));
  return h.digest('hex').slice(0, 10);
};
const file = (root: string, path: string) => {
  try { return readFileSync(join(root, 'public', path)); } catch { return ''; }
};
const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** A case's preview description: its short summary, or else its first sentence or two (up to about 200
 *  characters). LinkedIn suggests at most 100, so the build warns when a case has no summary. */
function summary(p: Project, summaries: Record<string, string>) {
  const own = summaries[p.id];
  if (own) return own;
  console.warn(`[link previews] ${p.id} has no SUMMARIES entry in src/content.ts (at most 100 characters); using its description.`);
  const text = strip(p.description);
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let out = '';
  for (const s of sentences) { if ((out + s).length > 200 && out) break; out += s; }
  return out.trim();
}

/** What a preview is drawn from: when this changes, the picture is redrawn. */
function signature(root: string, p?: Project) {
  const template = readFileSync(join(root, 'scripts/og/render.html'));
  return p ? hash(template, p.kicker, p.title, p.coverSrc ?? '', file(root, p.coverSrc ?? '')) : hash(template, 'home');
}

const shoot = (url: string, out: string) => new Promise<void>((resolve, reject) =>
  execFile(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630',
    '--force-device-scale-factor=2', '--virtual-time-budget=8000', `--screenshot=${out}`, url],
  { timeout: 60_000 }, (err) => (err && !existsSync(out) ? reject(err) : resolve())));

/** Redraws the previews that are missing or out of date. */
async function refresh(server: ViteDevServer) {
  if (!existsSync(CHROME)) return server.config.logger.warn('[og] Chrome not found; previews not redrawn (set CHROME).');
  const root = server.config.root;
  const { PROJECTS } = (await server.ssrLoadModule('/src/content.ts')) as { PROJECTS: Project[] };
  const addr = server.httpServer?.address();
  const origin = addr && typeof addr === 'object' ? `http://localhost:${addr.port}` : 'http://localhost:5173';
  const manifest = readManifest(root);
  const jobs = [{ id: HOME, sig: signature(root) }, ...PROJECTS.filter((p) => !p.minor && p.coverSrc).map((p) => ({ id: p.id, sig: signature(root, p) }))]
    .filter((j) => manifest[j.id] !== j.sig || !existsSync(join(root, OUT, `${j.id}.png`)));
  if (!jobs.length) return;
  mkdirSync(join(root, OUT), { recursive: true });
  for (const j of jobs) {
    try {
      await shoot(`${origin}/scripts/og/render.html${j.id === HOME ? '' : `?p=${j.id}`}`, join(root, OUT, `${j.id}.png`));
      manifest[j.id] = j.sig;
      writeFileSync(join(root, MANIFEST), JSON.stringify(manifest, null, 2) + '\n');
      server.config.logger.info(`[og] drew ${OUT}/${j.id}.png`);
    } catch (e) {
      server.config.logger.warn(`[og] couldn't draw ${j.id}: ${(e as Error).message}`);
    }
  }
}

/** The page head for a case: the home's, with the case's own title, description and preview. */
function caseHead(html: string, p: Project, summaries: Record<string, string>, v: string | undefined, homeV: string | undefined) {
  const title = `${p.title} · Jonathan Kicillof`;
  const desc = esc(summary(p, summaries));
  const img = v ? `${SITE}/og/${p.id}.png?v=${v}` : `${SITE}/og/${HOME}.png?v=${homeV}`;
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)} · lgtm</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}/${p.id}/`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${img}`)
    .replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${esc(`${p.title}: ${p.kicker}`)}`);
}

export function linkPreviews(): Plugin {
  let root = process.cwd();
  return {
    name: 'link-previews',
    configResolved(c) { root = c.root; },
    // The home's preview URL carries its version, so a redrawn picture is fetched again.
    transformIndexHtml(html) {
      const v = readManifest(root)[HOME];
      return html.replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}/og/${HOME}.png${v ? `?v=${v}` : ''}`);
    },
    configureServer(server) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let running = false;
      const later = (ms = 1500) => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          if (running) return later();
          running = true;
          try { await refresh(server); } finally { running = false; }
        }, ms);
      };
      server.httpServer?.once('listening', () => later(3000));
      server.watcher.on('change', (f) => { if (/src[\\/]content\.ts$|scripts[\\/]og[\\/]render\.html$|public[\\/]projects[\\/]/.test(f)) later(); });
      server.watcher.on('add', (f) => { if (/public[\\/]projects[\\/]/.test(f)) later(); });
    },
    // One page per main case, with its own preview.
    async closeBundle() {
      const dist = join(root, 'dist');
      if (!existsSync(join(dist, 'index.html'))) return;
      const { PROJECTS, SUMMARIES } = (await import('../src/content.ts')) as { PROJECTS: Project[]; SUMMARIES: Record<string, string> };
      const manifest = readManifest(root);
      const base = readFileSync(join(dist, 'index.html'), 'utf8');
      for (const p of PROJECTS.filter((x) => !x.minor)) {
        const v = existsSync(join(root, OUT, `${p.id}.png`)) ? manifest[p.id] : undefined;
        if (!v) this.warn(`no preview for ${p.id} yet (run npm run dev to draw it); using the home's`);
        mkdirSync(join(dist, p.id), { recursive: true });
        writeFileSync(join(dist, p.id, 'index.html'), caseHead(base, p, SUMMARIES, v, manifest[HOME]));
      }
    },
  };
}
