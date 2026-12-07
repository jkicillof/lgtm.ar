import '@fontsource-variable/archivo';
import './style.css';
import { initFavicon } from './favicon';
import { PROJECTS } from './content';

// lgtm.ar/<case> opens that main case on its own page; anything else is the full portfolio.
const slug = location.pathname.replace(/^\/+|\/+$/g, '');
const solo = slug ? PROJECTS.find((p) => !p.minor && p.id === slug) : undefined;
if (solo) import('./solo').then((m) => m.initSolo(solo));
else import('./site');

initFavicon();
