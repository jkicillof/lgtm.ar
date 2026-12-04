import '@fontsource-variable/archivo';
import './style.css';
import { initFavicon } from './favicon';

// VITE_COMING_SOON=true (set for production in netlify.toml) shows only the coming-soon page.
// Locally and on other branches it's unset, so the full site loads.
if (import.meta.env.VITE_COMING_SOON === 'true') import('./soon');
else import('./site');

initFavicon();
