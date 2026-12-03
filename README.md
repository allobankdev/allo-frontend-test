# Rocket Explorer

A small Vue app to browse, filter and add SpaceX rockets from the
[Launch Library 2 API](https://thespacedevs.com/llapi). Built for the
[Allo Bank frontend assignment](docs/ASSIGNMENT.md).

**Live demo:** _add the GitHub Pages URL here after the first deploy_

| Rocket list                                       | Rocket detail                                         | Missing data                                               |
| ------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| ![Rocket list](docs/screenshots/desktop-list.png) | ![Rocket detail](docs/screenshots/desktop-detail.png) | ![Missing data](docs/screenshots/desktop-missing-data.png) |

| Phone: list                                                                           | Phone: detail                                                                             |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/mobile-list.png" width="280" alt="Rocket list on a phone"> | <img src="docs/screenshots/mobile-detail.png" width="280" alt="Rocket detail on a phone"> |

## Requirements

| Requirement                                                              | Where                                                                                                                                                                                                                |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List with image, name and description                                    | [`pages/index.vue`](src/pages/index.vue), [`RocketCard.vue`](src/components/rockets/RocketCard.vue)                                                                                                                  |
| Filter the rockets                                                       | Search, family, status and sort, kept in the URL: [`rocketFilters.ts`](src/utils/rocketFilters.ts), [`useRocketFilters.ts`](src/composables/useRocketFilters.ts)                                                     |
| Add a rocket (client only)                                               | Validated form, saved in Pinia and `localStorage`: [`RocketFormDialog.vue`](src/components/rockets/RocketFormDialog.vue), [`stores/rockets.ts`](src/stores/rockets.ts)                                               |
| Detail: image, name, description, cost per launch, country, first flight | [`pages/rockets/[id].vue`](src/pages/rockets/[id].vue), [`RocketDetails.vue`](src/components/rockets/RocketDetails.vue)                                                                                              |
| Screens still work when data is missing                                  | One mapper turns empty or broken values into `null`; the UI shows "Not available" or an image placeholder: [`rocketMapper.ts`](src/api/rocketMapper.ts), [`RocketImage.vue`](src/components/rockets/RocketImage.vue) |
| Router                                                                   | File-based routes (`unplugin-vue-router`): list, detail, 404                                                                                                                                                         |
| State management                                                         | Pinia: [`stores/rockets.ts`](src/stores/rockets.ts)                                                                                                                                                                  |
| Lifecycles                                                               | `onMounted` loads the list; `watch` on the route id reloads the detail; `onBeforeUnmount` cancels the detail request and the search timer                                                                            |
| Components                                                               | 11 small components, each with a usage comment and an `@example`                                                                                                                                                     |
| Loading, Fail/Retry, Success                                             | Skeletons, an error with a Retry button, and the result, on both screens                                                                                                                                             |
| Responsive (nice to have)                                                | 1, 2 or 3 columns; the form fills the screen on phones                                                                                                                                                               |

## Getting started

Needs Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
```

The API URL has a working default. To change it, copy `.env.example` to `.env`.

| Script               | What it does                                                                     |
| -------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`        | Start the dev server                                                             |
| `npm test`           | Unit and component tests (Vitest)                                                |
| `npm run test:e2e`   | End-to-end tests (Playwright). Run `npx playwright install chromium` once first. |
| `npm run lint:check` | ESLint, without fixing                                                           |
| `npm run type-check` | `vue-tsc`                                                                        |
| `npm run build`      | Type-check and build for production                                              |

## How it is built

```
src/
  api/          fetch wrapper, endpoints, and the mapper from API data to the app's Rocket
  types/        the Rocket model
  stores/       Pinia store: API rockets + rockets the user added
  composables/  useRocketFilters (URL ⇄ filters), useRocketDetail (load one rocket)
  utils/        pure logic: filtering, formatting, validation, local rockets
  components/   rockets/* and states/* (EmptyState, ErrorState)
  pages/        index.vue, rockets/[id].vue, [...path].vue (404)
```

Data flows one way: **API → mapper → store → composables → pages → components.**
Components never see the raw API shape.

## Decisions and trade-offs

1. **Kept the starter stack.** Vue 3, Vuetify 3 and file-based routing come with the repo, so I
   used them as they are and added only Pinia. I did not upgrade the toolchain.
2. **One place decides what "missing" means.** The API sends `launch_cost` as a string, and
   `image_url`, `maiden_flight` and `launch_cost` are sometimes empty. `rocketMapper.ts` turns
   every such value into `null`. The format helpers then show "Not available", so a screen never
   prints `null`, `NaN` or `Invalid Date`.
3. **Filters live in the URL.** The URL is the only source of truth for the filters, so a reload,
   the back button and a shared link all show the same list. Filtering runs on the client, because
   all 13 rockets come in one request and the API has a rate limit.
4. **Fewer requests.** The list is fetched once and kept in the store. Opening a rocket from the
   list makes no request. A direct link to `/rockets/:id` fetches only that rocket. Calls made at
   the same time share one request.
5. **Added rockets are local.** The API is read-only. Added rockets get a `local-` id, go to the
   top of the list, and are saved in `localStorage`. The detail screen never asks the API for a
   `local-` id, because the API would only answer 404.
6. **Errors explain themselves.** Every failure becomes an `ApiError` with a kind: network,
   not found, rate limit (HTTP 429), server or invalid response. Each kind has its own message, and
   a 404 on the detail screen shows "Rocket not found" instead of a Retry button.
7. **The form is safe to close.** Cancel keeps the draft, so nothing is lost by mistake, and no
   confirmation dialog is needed. Image URLs must be `http` or `https`.
8. **Not added on purpose.** No TanStack Query, zod or VueUse. There are only two endpoints, and a
   typed mapper plus a small store cover them with less code to read.

## Tests

| Level              | Tool                                                   | What it covers                                                                                                                                                       |
| ------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and component | Vitest + Vue Test Utils (86 tests)                     | Mapper (using a response captured from the live API), HTTP errors, filters and URL round trip, validation, store, detail composable, cards, detail view, form dialog |
| End-to-end         | Playwright (17 tests, on desktop Chrome and a Pixel 7) | List, filters in the URL, add a rocket, detail, missing data, 404, error and Retry, rate limit                                                                       |

The E2E tests mock the API with `page.route` and the same captured response, so they are stable
and never hit the rate limit.

CI (GitHub Actions) runs lint, type-check, unit tests, build and E2E on every push and pull
request. A second workflow deploys `main` to GitHub Pages.

## Changes to the starter

- `src/router/index.ts` imports from `vue-router` instead of `vue-router/auto`. Since
  `vue-router` 4.6, the `vue-router/auto` path is an empty file, and the type-check fails.
- `@tsconfig/node22` is pinned to `22.0.1`. Newer versions use `lib: es2024`, which TypeScript 5.6
  does not support.
- `.prettierrc.json` keeps the starter's style (no semicolons, single quotes). Two ESLint layout
  rules that conflict with Prettier are turned off.

## With more time

- Edit and delete added rockets (delete with a confirmation dialog).
- Automated accessibility checks (axe) in the E2E run.
- Show stale data while a new request runs, instead of a skeleton.
- Responsive image sizes. The API images are large.
