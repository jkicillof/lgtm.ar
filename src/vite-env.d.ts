/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'true' shows the coming-soon page instead of the site (production only, see netlify.toml). */
  readonly VITE_COMING_SOON?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
