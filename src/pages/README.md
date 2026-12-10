# Pages

Route components rendered by `src/router/index.ts`:

- `index.vue` -> `/` (rocket list)
- `rockets/[id].vue` -> `/rockets/:id` (rocket detail)
- `[...path].vue` -> catch-all Not Found page

The `unplugin-vue-router` Vite plugin is still part of the starter, but the
routes themselves are declared explicitly in `src/router/index.ts`.
