/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Launch Library 2 base URL, without trailing slash. Defaults to the lldev host. */
  readonly VITE_LL2_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
