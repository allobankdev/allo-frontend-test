/// <reference types="vite/client" />
/// <reference types="unplugin-vue-router/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_IMAGE_PROXY_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
