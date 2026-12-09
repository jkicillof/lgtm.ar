// A single main case on its own page (lgtm.ar/<case>): what a shared link to a case opens, with its
// own link preview (written at build time, see vite.config.ts). The same case and zoom as in the
// portfolio, with a back arrow where the menu sits, to that case in the full portfolio.
import type { Project } from './content';
import { contactHtml, initClock, initShare, projectHtml } from './parts';
import { initZoom } from './zoom';
import BACK_ICON from './icons/arrow-back.svg?raw';

export function initSolo(p: Project) {
  const app = document.getElementById('app')!;
  document.title = `${p.title} · lgtm`;
  document.documentElement.classList.add('is-solo');
  app.innerHTML = `
    <nav class="toc" aria-label="Portfolio">
      <a class="toc-btn" href="/#${p.id}" aria-label="Back to the portfolio">${BACK_ICON}</a>
    </nav>
    <main>${projectHtml(p, true)}</main>
    ${contactHtml(true)}`;

  // The case's text slides in, and each picture unmasks as it scrolls in, as in the portfolio.
  const once = (cls: string, margin: string, threshold = 0) => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add(cls);
      io.unobserve(e.target);
    }), { rootMargin: margin, threshold });
    return io;
  };
  const inView = once('is-in', '-35% 0px -35% 0px');
  app.querySelectorAll('.project').forEach((s) => inView.observe(s));
  const reveal = once('is-shown', '0px 0px -12% 0px', 0.05);
  app.querySelectorAll('.gallery .shot').forEach((s) => reveal.observe(s));

  // Every frame takes its picture's own proportions once the file is in.
  app.querySelectorAll<HTMLImageElement>('.shot > figure:not(.stack) > img').forEach((im) => {
    const honour = () => {
      if (im.naturalWidth && im.naturalHeight) im.closest<HTMLElement>('.shot')!.style.aspectRatio = `${im.naturalWidth} / ${im.naturalHeight}`;
    };
    if (im.complete) honour(); else im.addEventListener('load', honour, { once: true });
  });

  initClock(app);
  initShare(app);
  initZoom(app);
}
