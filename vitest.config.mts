import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.mts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'happy-dom',
      root: fileURLToPath(new URL('./', import.meta.url)),
      include: ['tests/unit/**/*.spec.ts', 'src/**/*.spec.ts'],
      exclude: [...configDefaults.exclude, 'e2e/**'],
      setupFiles: ['tests/setup.ts'],
      restoreMocks: true,
      server: {
        deps: {
          inline: ['vuetify'],
        },
      },
      coverage: {
        provider: 'v8',
        include: ['src/api/**', 'src/features/**', 'src/lib/**'],
        reporter: ['text', 'html', 'json-summary'],
      },
    },
  }),
)
