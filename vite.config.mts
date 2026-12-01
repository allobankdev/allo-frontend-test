// Plugins
import Vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import VueRouter from 'vue-router/vite'

// Utilities
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Sub path deploys (GitHub Pages serves /<repo>/). Router and assets read it
  // through import.meta.env.BASE_URL.
  base: process.env.VITE_BASE || '/',
  plugins: [
    // Must run before Vue(): file based routing from src/pages
    VueRouter({
      dts: 'typed-router.d.ts',
      caseSensitive: false,
      // The list is the landing page: bundle it with the entry so its first
      // paint does not wait on a second chunk request (mobile LCP). Detail and
      // 404 stay lazy.
      importMode: filepath => (/src\/pages\/index\.vue$/.test(filepath) ? 'sync' : 'async'),
    }),
    Vue({
      template: { transformAssetUrls },
    }),
    // https://github.com/vuetifyjs/vuetify-loader/tree/master/packages/vite-plugin#readme
    Vuetify({
      autoImport: true,
    }),
    Components({
      dts: 'components.d.ts',
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
  },
  preview: {
    port: 4173,
  },
})
