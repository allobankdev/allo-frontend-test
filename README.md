# SpaceX Rockets

A small Vue 3 app that lists SpaceX rockets from the [Launch Library 2](https://thespacedevs.com/llapi) API and shows the details of each one. This is my solution for the Allo Bank frontend technical assignment.

## Features

- **List screen:** image, name and description for every rocket, with search by name, family chips, an "Active only" switch and a "Reset filters" button.
- **Add a rocket:** a dialog with validation. Only the name is required. The new rocket appears at the top of the list and lives in the running app only (the API is read-only).
- **Detail screen:** image, name, description, cost per launch, country and first flight.
- **Missing data:** a rocket without an image, cost, date or description still renders. Fallbacks come from one place (`features/rockets/utils/fallbacks.ts`).
- **UI states:** loading skeletons, an error message with a **Retry** button, and the success view. An empty filter result offers "Clear filters".
- **Responsive:** 1 column on phones, 2 on tablets, 3 to 4 on desktops. The detail page stacks image and text on small screens.

## Stack

Vue 3, Vuetify 3, TypeScript (strict), Vite, file-based routing (`unplugin-vue-router`), Pinia for state, Vitest and Vue Test Utils for tests. No other UI or HTTP library: a thin `fetch` wrapper is enough for one public API.

## Getting started

Requires Node 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check (`vue-tsc`) and build for production |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (with `--fix`) |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests in watch mode |

### Configuration

The API host comes from `VITE_API_BASE_URL` and defaults to `https://lldev.thespacedevs.com`. Copy `.env.example` to `.env.local` to change it. The default is the development host on purpose: the production host (`ll.thespacedevs.com`) allows only 15 requests per hour. The API version is pinned to `2.2.0` in the API module.

## Structure

```
src/
├── pages/                    routes: / (list), /rockets/:id (detail), catch-all (not found)
├── features/rockets/
│   ├── api/                  rocketApi (fetch calls) and rocketMapper (API shape -> Rocket)
│   ├── store/                Pinia store: list cache, load status, rockets added in the app
│   ├── composables/          useRocketFilter, useAddRocketForm, useRocketDetail
│   ├── components/           presentational components (card, grid, filter bar, dialog, detail view)
│   ├── utils/                format (cost, date), fallbacks, validation rules
│   └── types.ts              internal Rocket model
├── shared/
│   ├── api/http.ts           the only place that calls fetch, maps failures to friendly errors
│   └── components/           StateView (loading / error + retry / empty), NotFoundView
└── plugins/                  Vuetify theme (space dark palette), Pinia, router
```

## Design decisions

- **Layers.** Page -> composable -> store -> API module. Components never call `fetch`. Only the mapper knows the API field names, so components work with one display-ready `Rocket` model.
- **Fallbacks once.** The mapper turns `null` and empty values into explicit fallbacks ("No description available.", "Not available", a placeholder image) and formats cost and dates. Components never check for `null`.
- **State management.** One Pinia store holds the API list, the rockets added in the app, the load status and the error. The list loads once and is cached, so moving between pages does not refetch. `retry()` re-runs the load, and concurrent calls share one request.
- **Filters are local UI state,** not in the store and not in the URL. They live in `useRocketFilter` at module level, so going to a detail page and pressing back returns to the same filtered list. A page reload clears them. "Reset filters" restores the defaults.
- **Detail page.** It reads the rocket from the store when the list was visited first. On a direct visit or refresh it fetches `/config/launcher/:id/` itself, and shows "Rocket not found" for an unknown id. Late responses after leaving the page are ignored.
- **Lifecycle.** `onMounted` triggers the first load. The filter composable clears its debounce timer when its scope is disposed.
- **Added rockets** get a `local-<uuid>` id, so the detail page works for them too. Adding a rocket clears active filters so it is visible at the top.
- **Theme.** Colors are theme tokens in `plugins/vuetify.ts`, no raw hex values in components. Orange is the single accent.

## Tests

`npm test` runs the unit tests (82 at the time of writing): the mapper (including missing fields), format helpers, validation rules, the filter logic and its reset, the add-rocket form, the store (load, failure, retry, shared in-flight request), the detail composable (cache hit, direct visit, 404, late response), the HTTP wrapper (status, network and timeout errors) and the `StateView` component (loading, error with retry, success, empty).

## Notes on the starter

Two fixes were needed to get a clean `npm install` and `npm run build` to pass, both in `package.json` / `tsconfig`: `@tsconfig/node22` is pinned to `22.0.1` (newer releases use a `--lib` value the pinned TypeScript 5.6 rejects), and `vue-router` is pinned to `4.5.1` (with 4.6.x, `vue-tsc` fails with `TS2306: vue-router-auto.d.ts is not a module` when used with `unplugin-vue-router` 0.10). The generated `typed-router.d.ts` and `components.d.ts` are committed and included in `tsconfig.app.json`.
