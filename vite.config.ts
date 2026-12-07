import { defineConfig } from 'vite';
import { linkPreviews } from './scripts/og.ts';

export default defineConfig({
  plugins: [linkPreviews()],
});
