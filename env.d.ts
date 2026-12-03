/// <reference types="vite/client" />
/// <reference types="unplugin-vue-router/client" />

interface ImportMetaEnv {
  /** Launch Library 2 base URL, e.g. https://lldev.thespacedevs.com/2.2.0 */
  readonly VITE_LL2_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
