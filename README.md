# SpaceX Rockets

A small Vue 3 website that lists SpaceX rockets from the [Launch Library 2 API](https://thespacedevs.com/llapi)
and shows the details of each one. You can filter the list and add your own rockets.

The assignment brief is in [BRIEF.md](BRIEF.md).

## Run it

Needs Node.js 20 or newer (tested with Node 26.15 and npm 11.21).

```bash
npm ci        # install the exact versions from package-lock.json
npm run dev   # start the dev server on http://localhost:3000
```

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds the production files into `dist/` |
| `npm run preview` | Serves the built `dist/` folder |
| `npm test` | Runs the unit tests (Vitest) |
| `npm run type-check` | Type-checks the app and the tests |
| `npm run lint` | Lints and **fixes** files; use `npx eslint .` to only check |

## Features

- **Rocket list** (`/`): image, name and description of every SpaceX rocket.
- **Filter**: search by name or description, and filter by family (Falcon, Starship).
  The filter is kept when you open a rocket and come back.
- **Add a rocket**: a form with validation. The API is read-only, so added rockets live only
  in the running app and are lost on reload. A new rocket appears first in the list, and its detail page works.
- **Rocket detail** (`/rockets/:id`): image, name, description, cost per launch, country, first flight and family.
  Works on a page refresh or when opened from a link.
- **Missing data**: some rockets have no image, cost or first flight. Missing values show as "Unknown",
  and a missing or broken image shows a placeholder.
- **Loading, error and retry**: both screens show a spinner while waiting, and an error message
  with a **Retry** button if the request fails.
- **Responsive**: the grid goes from one column on phones to four on wide screens.

## How it's built

Vue 3, TypeScript, Vuetify 3, Vite, vue-router with file-based routes (`unplugin-vue-router`), Pinia, Vitest.

```
src/
  api/rockets.ts          API calls, converting API data to the app's Rocket model, error messages
  types/rocket.ts         Types for the API response and the app's Rocket model
  stores/rockets.ts       Pinia store: rocket list, added rockets, loading status, filter
  composables/
    useRocket.ts          Loads one rocket for the detail screen (store first, then the API)
    usePageTitle.ts       Sets the browser tab title
  pages/                  One file per route
    index.vue             Rocket list screen
    rockets/[id].vue      Rocket detail screen
  components/
    AsyncState.vue        Loading / error with Retry / content, used by both screens
    RocketCard.vue        One rocket in the list
    RocketDetails.vue     The detail card
    RocketFilters.vue     Search box and family select
    RocketImage.vue       Image with a placeholder when missing or broken
    AddRocketDialog.vue   "Add rocket" form
  utils/
    filter.ts             Filtering the list
    format.ts             Cost, date and "Unknown" for display
    rocketForm.ts         Form fields, validation rules, conversion to a rocket
```

Tests sit next to the code in `__tests__` folders and cover the API conversion, the store,
the detail-screen loading logic, filtering, formatting and the form rules.

### How the requirements map to the code

| Requirement | Where |
|---|---|
| Routing | File-based routes in `src/pages`; cards link to the typed route `/rockets/[id]` |
| State management | Pinia store `src/stores/rockets.ts` (list, added rockets, status, filter) |
| Lifecycle | `onMounted` loads the list; the detail screen reloads when the ID changes (`watch`) and cancels its request when you leave (`onScopeDispose` + `AbortController`) |
| Components | `src/components`, with presentational components that take props and emit events |
| Loading / error / retry / success | `AsyncState.vue` on both screens |

## Decisions and trade-offs

- **API version 2.2.0 on the `lldev` host**, as the brief says. `mode=detailed` adds the description, and `limit=20`
  returns all 13 rockets in one request.
- **The list is loaded once and kept in the store.** Going back from a detail page doesn't refetch, which spares
  the rate-limited API. The cost: no automatic refresh while the app is open.
- **The detail screen uses the store first, then the API.** Added rockets exist only in the store, and a refresh
  or direct link needs the API. The cost: two ways to get the data.
- **API data is converted to a clean `Rocket` model in one place** (`toRocket`): the cost text becomes a number,
  and blank values become `null`. Components never see the API's field names.
- **Rocket IDs are strings**: API rockets keep their number as text (`"164"`), added rockets get `local-1`, `local-2`, ...
  One ID type, and added IDs can't clash with the API's.
- **`fetch` instead of axios**: two GET requests don't need a library.
- **Dates are formatted in UTC**: the API's dates have no time, so formatting in UTC shows the same day in every time zone.
- **Template changes** (first commit): TypeScript went from 5.6 to 5.9 because the current `@tsconfig/node22`
  uses `es2024`, which TypeScript 5.6 can't read. The router now imports from `vue-router` instead of the deprecated
  `vue-router/auto`. A lockfile is committed so everyone installs the same versions.

## Known limits

- Added rockets are lost when the page reloads (the brief only asks for them to appear in the running app).
- The API's images are large (up to 1920 pixels wide), so they can load slowly on a phone connection.
- `npm audit` reports issues in development tools only (an old esbuild in Vite 5, minimatch).
  They affect the local dev server, not the built site. Fixing them needs major upgrades of the template's tooling.
