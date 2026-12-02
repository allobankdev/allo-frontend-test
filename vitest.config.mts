import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.mts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude],
      setupFiles: ['./src/test/setup.ts'],
      server: {
        deps: {
          inline: ['vuetify'],
        },
      },
    },
  }),
)
