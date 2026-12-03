# SpaceX Rockets: solution notes

A Vue 3 + Vuetify 3 app with two screens: a rocket list and a rocket detail page. It uses
data from Launch Library 2 (`2.2.0`, on the `lldev` host).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 37 unit and component tests (Vitest + Vue Test Utils)
npm run lint
npm run build      # type check + production build
```

To use another API host, copy `.env.example` to `.env.local` and change `VITE_LL2_BASE_URL`.
The production host allows only 15 requests per hour.

## Features

| Requirement | How it works |
|---|---|
| Rocket list (image, name, description) | `pages/index.vue` shows a responsive grid of `RocketCard`s |
| Filter | Search by name or description (every word must match), a **country** filter, and a **known cost only** switch. Filters are kept in the URL (`/?q=falcon&cost=1`), so they survive a refresh and are still there when you come back from a detail page |
| Add a rocket | `AddRocketDialog` validates the form, and the store adds the rocket to the top of the list (in memory only, because the API is read-only) |
| Rocket detail | `pages/rockets/[id].vue` shows image, name, description, cost per launch, country and first flight |
| Missing data | API data is cleaned into a `Rocket` model once, so a missing value becomes `null`. The screens then show a placeholder image, "No description available", "Not available" or "Not flown yet / unknown" |
| Loading / Fail + Retry / Success | A reusable `AsyncContent` component handles these three states on both screens |
| Responsive | The grid has 1 to 4 columns depending on screen width. The detail layout stacks on phones |

## Structure

```
src/
  api/          http.ts: fetch wrapper (timeout, cancelling, friendly error messages)
                launchers.ts: LL2 endpoints and API types
  models/       rocket.ts: the app's Rocket model and the API-to-model mapping
  stores/       rockets.ts: Pinia store (list, added rockets, rockets loaded one by one)
  composables/  useAsyncData.ts: loading/error state for one request, cancelled on unmount
  utils/        filterRockets.ts (pure filtering), format.ts (cost, date, country)
  components/   AsyncContent, RocketCard, RocketImage(+Placeholder), RocketFilters,
                AddRocketDialog, RocketFact
  pages/        index.vue (list), rockets/[id].vue (detail), [...path].vue (404)
  __tests__/    unit tests for the model, filters, formatting and store,
                plus component tests that mount the real app with a mocked API
```

## Design decisions

- **Map API data once, at the edge.** Components only see the `Rocket` model. Empty strings, a
  `launch_cost` of `"0"`, invalid dates and non-http image URLs all become `null`, so each screen
  only has to handle one kind of "missing".
- **Load the list once and reuse it.** The API is rate limited, so the list is fetched once per
  session. Clicking a card opens the detail page with no extra request. The single-rocket endpoint
  is only called when there's nothing cached, for example when a detail page is opened by direct
  link or after a refresh. Results from that call are cached too.
- **Cancel requests nobody needs anymore.** `useAsyncData` cancels a request when the page
  unmounts or when a newer request starts, so a slow response can never overwrite newer data.
- **Errors you can act on.** Network failures, timeouts, rate limits (429) and server errors each
  get their own message. "Not found" hides the Retry button, because retrying can't help, and
  offers a link back to the list instead.
- **Added rockets are kept in memory.** They have `local-N` ids and an "Added by you" chip. After
  a page refresh they're gone, as the brief allows, and their detail URL then shows "Rocket not found".

## Changes to the starter setup

- Added **Pinia** for state, plus **Vitest**, **@vue/test-utils** and **jsdom** for tests.
- Imports now come from `vue-router` instead of `vue-router/auto`. The installed
  `unplugin-vue-router` (0.10) no longer has the `vue-router/auto` module, so type checking failed.
  Route types are generated into `src/typed-router.d.ts`, which is committed so the type check
  works on a fresh clone.
- Pinned `@tsconfig/node22` to `22.0.0`. Newer versions use the `es2024` lib, which the starter's
  TypeScript 5.6 doesn't support, so `npm run build` failed on a fresh install.
