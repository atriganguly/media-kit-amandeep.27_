/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Injected by vite.config.ts (see adminDefines). Empty strings disable the admin UI. */
declare const __ADMIN_KEY_HASH__: string;
declare const __ADMIN_SALT__: string;
declare const __ADMIN_REPO__: string;
declare const __ADMIN_BRANCH__: string;
