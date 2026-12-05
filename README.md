# SpaceX Rockets

Small Vue app that lists SpaceX rockets from the Launch Library 2 API and shows a detail page for each one.

Built for the Allo Bank frontend technical assignment.

## Stack

- Vue 3 + TypeScript (`<script setup>`)
- Vuetify 3 for UI components
- Vue Router with file-based routes (`unplugin-vue-router`)
- Pinia for state
- Vite

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build` (type-check + production build), `npm run type-check`.

## What it does

- **List page** (`/`): rocket image, name and description for every rocket, a search box, and an "Add rocket" form.
- **Detail page** (`/rockets/:id`): image, name, description, cost per launch, country and first flight.
- Loading, error (with a Retry button) and success states on both pages.
- Missing data is handled: no image shows a placeholder, no description or cost shows a fallback text, and missing values show `N/A`.

## Project structure

```
src/
  components/   RocketCard, RocketImage, ErrorState, AddRocketDialog
  pages/        index.vue (list), rockets/[id].vue (detail)
  stores/       rocket.ts (Pinia store)
  services/     http.ts (fetch wrapper), rocketApi.ts (API calls + mapping)
  types/        rocket.ts
  utils/        format.ts (cost and date formatting)
```

## Notes

- Uses API version 2.2.0 on `lldev.thespacedevs.com`, as the assignment says. The production host has a much lower rate limit.
- API responses are mapped once in `toRocket()` (`services/rocketApi.ts`), so the UI works with a clean `Rocket` type instead of checking for nulls everywhere.
- The list is loaded once. Going back from the detail page does not refetch. Opening a detail page directly fetches only that one rocket.
- Rockets added through the form live in memory only (the API is read-only), so they disappear on refresh. They get ids like `local-1`, which is how the detail page knows it cannot fetch them.
- `package-lock.json` is committed on purpose. The starter has none, and without it `typescript` and `@tsconfig/node22` can resolve to versions that do not work together.