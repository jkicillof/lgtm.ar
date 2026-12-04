// Coming soon: just the hairlines, lgtm with its cycling senses, and one honest line. No cards, menu, scroll or contact.
import { introHtml, initIntro } from './intro';

document.documentElement.classList.add('is-soon');
const app = document.getElementById('app')!;
app.innerHTML = `
  <section class="hero soon" aria-label="Coming soon">
    <div class="stage">${introHtml('<p>This doesn’t look great yet, but it will.</p>')}</div>
  </section>`;
initIntro(app.querySelector<HTMLElement>('.stage')!);
