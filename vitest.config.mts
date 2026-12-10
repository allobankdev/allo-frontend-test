// https://vitest.dev/config/
import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.mts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      // Folder tooling lokal (hidden) bukan bagian dari test suite aplikasi.
      exclude: [...configDefaults.exclude, 'e2e/**', '**/.*/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      setupFiles: ['./src/test/setup.ts'],
      server: {
        deps: {
          // Vuetify mengimpor file .css dari node_modules; harus di-inline agar
          // ditransform Vitest, bukan dieksekusi Node mentah.
          inline: ['vuetify'],
        },
      },
      // Spec fitur pertama ditambahkan bersama implementasi; jangan gagalkan CI
      // hanya karena belum ada test.
      passWithNoTests: true,
    },
  }),
)
