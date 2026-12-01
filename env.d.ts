/// <reference types="vite/client" />
/// <reference types="unplugin-vue-router/client" />

interface ImportMetaEnv {
  /** Host of the Launch Library 2 API. Defaults to the development host. */
  readonly VITE_API_BASE_URL?: string
}
