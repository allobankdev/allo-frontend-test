# Implementation Plan — Allo Bank Frontend Assignment (Rockets)

This plan follows the order of `README.md`. Each section says what the requirement
means, what to build and how to check it.

---

## 0. Starting point and stack

The repo already has a scaffold. Keep it and don't change the stack:

| Concern            | Tool (already in repo unless marked)                         |
| ------------------ | ------------------------------------------------------------ |
| Framework          | Vue 3 (`<script setup lang="ts">`)                           |
| UI kit             | Vuetify 3 (auto-import, dark theme)                          |
| Build              | Vite 5                                                       |
| Language           | TypeScript 5.6 + `vue-tsc` type-check                        |
| Routing            | `vue-router` 4 + `unplugin-vue-router` (file-based `src/pages`) |
| State management   | **Pinia — to add** (`npm i pinia`)                           |
| Lint               | ESLint 9 flat config (vue + typescript)                      |

Setup tasks:
- [ ] Fork the repo (see §6). The branch `feat/allo-spacex` is already created.
- [x] `npm install`, then `npm i pinia`.
- [x] Register Pinia in `src/plugins/index.ts` (`app.use(createPinia())`).
- [x] Delete `src/components/HelloWorld.vue` and set `<title>` in `index.html` to e.g. "SpaceX Rockets".
- [x] Add `src/config.ts` with `API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'`.
  Keep it overridable through `import.meta.env.VITE_API_BASE_URL` if you like.

### Target folder structure

```
src/
  api/
    http.ts               # small fetch wrapper: base URL, JSON, errors, AbortSignal
    rockets.ts            # getRockets(), getRocketById(id)
  types/
    rocket.ts             # LL2 DTO types + the app's Rocket domain model
  utils/
    rocketMapper.ts       # DTO -> Rocket (handles nulls)
    format.ts             # formatCurrency, formatDate, countryName, fallback "—"
  stores/
    rockets.ts            # Pinia store: list, detail cache, filters, added rockets, status
  composables/
    useRocketFilter.ts    # (optional) filter logic kept out of the page
  components/
    common/
      LoadingState.vue
      ErrorState.vue      # message + Retry button (emits `retry`)
      EmptyState.vue
      RocketImage.vue     # v-img with placeholder when image_url is missing or broken
    rocket/
      RocketCard.vue
      RocketList.vue
      RocketFilterBar.vue
      AddRocketDialog.vue
      RocketDetail.vue
  pages/
    index.vue             # Rocket list screen       -> "/"
    rockets/[id].vue      # Rocket detail screen     -> "/rockets/:id"
    [...path].vue         # 404 / not found
```

---

## 1. Functional requirements

### 1.1 List of rockets (image, name, description)

**Meaning:** the home screen shows every rocket from the API. Each card shows
`image_url`, `full_name` and `description`.

Tasks:
- [x] `types/rocket.ts`:
  - `LauncherConfigDto`: the raw API shape, with only the fields we use:
    `id, name, full_name, description, image_url, launch_cost, maiden_flight,
    manufacturer: { name, country_code } | null`, plus optional extras such as
    `active`, `reusable`, `family`, `variant`.
  - `LauncherListResponseDto`: `{ count, next, previous, results: LauncherConfigDto[] }`.
  - `Rocket`: the domain model the UI uses. Every optional field is `T | null`:
    ```ts
    interface Rocket {
      id: string            // string so local ids like "local-<uuid>" also fit
      name: string
      description: string | null
      imageUrl: string | null
      launchCost: number | null
      countryCode: string | null
      firstFlight: string | null   // ISO date
      isLocal: boolean             // true for rockets the user added
    }
    ```
- [x] `utils/rocketMapper.ts`: `toRocket(dto)`. This is the **only** place that knows
  the API field names. It turns empty strings and `undefined` into `null`, and parses
  `launch_cost`, which can be a string, into a number.
- [x] `api/rockets.ts`:
  - `getRockets()` →
    `GET /config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20`.
    **Both `mode=detailed` and `limit=20` are required.** Without `limit=20` you get
    only 10 rockets plus a `next` page.
  - `getRocketById(id)` → `GET /config/launcher/:id/`
- [x] `RocketCard.vue`: props `rocket: Rocket`. It shows the image, the name and the
  description cut to about 3 lines. The whole card is a `router-link` to `/rockets/:id`.
- [x] `RocketList.vue`: a responsive grid (`v-row`/`v-col cols=12 sm=6 md=4 lg=3`).

Done when: all 13 SpaceX rockets show up as cards.

### 1.2 Filter rockets

**Meaning:** the user can narrow down the list. The README doesn't say how, so pick
something simple and clear.

Tasks:
- [x] `RocketFilterBar.vue`, with a two-way binding to the store's filter state:
  - Text search on name and description (case-insensitive, debounced about 300 ms).
  - Optional extras: a "has image" or "active" toggle, and sorting by name or first flight.
- [x] Filtering happens **on the client** as a store getter
  (`filteredRockets = computed(...)`). The full list is already loaded, so there are
  no extra API calls, which matters with the rate limit.
- [ ] Optional (removed): sync the search term to the URL query (`?q=falcon`) so a filter
  survives a refresh and can be shared.
- [x] Show `EmptyState` with a "Clear filter" action when nothing matches.

Done when: typing "falcon" shows only Falcon rockets, and clearing the box shows all of them again.

### 1.3 Add a new rocket (local only)

**Meaning:** the API is read-only. A new rocket only has to exist in the running
app's state. It doesn't need to be saved anywhere.

Tasks:
- [x] `AddRocketDialog.vue` (`v-dialog` + `v-form`), with these fields:
  - name (**required**), description, image URL (must be a valid URL if filled in),
    cost per launch (number ≥ 0), country code (2–3 letters), first flight (date).
- [x] When the form is submitted, call the store action `addRocket(input)`. It:
  - creates `id = 'local-' + crypto.randomUUID()` and sets `isLocal: true`
  - **adds the new rocket to the start of the list** so the user sees it straight away
- [x] The new rocket must follow the active filter, just like API rockets.
- [x] Clicking a local rocket opens its detail page **from the store** and makes
  **no API call**, because the API doesn't know that id (see 1.4).
- [x] After adding, show a snackbar ("Rocket added"). Mark local rockets with a small
  "Local" chip.
- [ ] Optional (not done): save added rockets to `localStorage`. This isn't required; if you do
  it, mention it in the PR.

Done when: an added rocket shows in the list, works with the filter and opens its
detail page. Keep in mind that it disappears after a full page reload, which is the
expected behaviour.

### 1.4 Rocket detail (image, name, description, cost, country, first flight)

**Meaning:** clicking a card opens `/rockets/:id`, which shows the six fields.

Tasks:
- [x] `pages/rockets/[id].vue`: reads `route.params.id`.
- [x] Store action `fetchRocketById(id)`, which loads data in this order:
  1. Local rocket (`local-*`): read it from the store. No network call.
  2. A rocket already in the list or the detail cache: show it right away (no spinner).
  3. Anything else, for example opening the URL directly: call `GET /config/launcher/:id/`.
- [x] `RocketDetail.vue` shows:
  - image (`RocketImage`)
  - name, description
  - cost per launch → `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' })`
  - country → `country_code` (e.g. "USA"). Optionally also the full name through a small map or `Intl.DisplayNames`.
  - first flight → `Intl.DateTimeFormat` (e.g. "4 Jun 2010")
- [x] A "Back to list" button. Going back must **keep the list and the filter**,
  because they live in the store, so the list doesn't load again.
- [x] Unknown id (the API returns 404) → a "Rocket not found" screen with a link back.
  Don't show a retry button for this case.

Done when: every rocket opens its own detail page, and refreshing a detail page loads it on its own.

### 1.5 Display correctly when data is missing

**Meaning:** some rockets have `null` for `launch_cost`, `maiden_flight` or `image_url`.
The UI must not break, show "null", "NaN" or "Invalid Date", or show a broken image.

Tasks:
- [x] Handle `null` in one place, the mapper plus the `format.ts` helpers. Every
  formatter returns a fallback such as `"Not available"` / `"—"` for `null`.
- [x] `RocketImage.vue`: when there is no URL **or** the image fails to load
  (`@error`), show a placeholder (an mdi rocket icon on a neutral background) with
  the **same aspect ratio**, so the grid stays even.
- [x] Description missing → "No description available."
- [x] Manufacturer missing → country "Unknown".
- [x] Check this by hand on the real rockets that have nulls, and on a local rocket
  added with only a name.

---

## 2. API

- Host: `https://lldev.thespacedevs.com/2.2.0`. **Don't** use `ll.thespacedevs.com`,
  which allows only 15 requests an hour. **Don't** switch to 2.3.0.
- `api/http.ts`:
  - `request<T>(path, { signal })`: a `fetch` wrapper that throws a typed `ApiError`
    with the `status` for any response that isn't 2xx, so the UI can tell 404 apart
    from network errors and 429.
  - It takes an `AbortSignal` so a page can cancel its request when it unmounts.
- Save requests:
  - Fetch the list **once**. If the store already has it, reuse it.
  - Cache detail responses by id.
- Status 429 (rate limited) → show a friendly message such as "Too many requests,
  try again in a moment", with the same Retry button.

---

## 3. Non-functional requirements

### 3.1 Use the Launch Library 2 API
Covered by §2. All network code lives in `src/api`. Components never call `fetch` themselves.

### 3.2 Routers
- File-based routes through `unplugin-vue-router`, which is already set up:
  - `/` → `pages/index.vue`
  - `/rockets/:id` → `pages/rockets/[id].vue`
  - `/:path(.*)*` → `pages/[...path].vue` (404)
- Use the typed route params (`useRoute('/rockets/[id]')`).
- Optional: add a `scrollBehavior` that brings back the list's scroll position when the user goes back.
- Set the page title for each route (`document.title`, or a `meta.title` plus `afterEach`).

### 3.3 State management (Pinia)
`stores/rockets.ts`, setup-store style:
```
state:    rockets: Rocket[]            // API + local
          detailCache: Record<id, Rocket>
          listStatus:  'idle'|'loading'|'success'|'error'
          listError:   string | null
          detailStatus / detailError
          filters: { search: string, ... }
getters:  filteredRockets, getById(id)
actions:  fetchRockets({ force? }), fetchRocketById(id), addRocket(input), resetFilters()
```
Keep the store small and readable. Components get state from the store and send
user actions to it.

### 3.4 Lifecycles
Use the hooks on purpose and add a short comment explaining each one:
- `onMounted` on the list page → `store.fetchRockets()` (does nothing if already loaded).
- `watch(() => route.params.id, …, { immediate: true })` on the detail page → loads
  again when moving between details without leaving the page.
- `onBeforeUnmount` / `onUnmounted` → abort the in-flight request
  (`AbortController`) and clear the search debounce timer.
- Optional: `onBeforeRouteLeave` in `AddRocketDialog` or the page, to warn about an unsaved form.

### 3.5 Component-based design (bonus points)
- Pages stay thin: they handle the route, the store and the lifecycle.
- Components only show data: props in, events out (`RocketCard`, `RocketDetail`,
  `ErrorState`, …).
- Reusable state components (`LoadingState`, `ErrorState`, `EmptyState`,
  `RocketImage`) are shared by both screens.

### 3.6 UI states: Loading, Fail/Retry, Success
On **both** screens:

| State    | List screen                                  | Detail screen                         |
| -------- | -------------------------------------------- | ------------------------------------- |
| Loading  | Skeleton cards (`v-skeleton-loader`) or spinner | Skeleton/spinner                   |
| Error    | `ErrorState` + **Retry** → `fetchRockets({force:true})` | `ErrorState` + **Retry** → `fetchRocketById(id)` |
| Success  | Grid (or `EmptyState` if the filter matches nothing) | `RocketDetail`               |
| Not found| —                                            | "Rocket not found" + Back             |

- To test the error and retry flow, turn the network off in DevTools (or point the
  base URL to a bad host), check that the Retry button appears, turn the network
  back on, press Retry and check that the data loads.

---

## 4. Nice to have: responsive design
- Use Vuetify's grid breakpoints for the card grid: 1 column on mobile, 2 on tablet, 3–4 on desktop.
- Detail page: image and info side by side on `md+`, stacked on mobile.
- Filter bar: wraps on small screens. Use a full-screen dialog on mobile (`:fullscreen="smAndDown"` via `useDisplay`).
- Check it in DevTools at 375px, 768px and 1280px.

---

## 5. Code quality (what the reviewers grade)
- [x] No `any`. The DTO type and the domain type are kept apart.
- [x] `npm run lint` and `npm run build` (which runs the type-check) both pass with no errors.
- [x] Each file does one job. Use clear names and no magic strings; put API params in constants.
- [x] Optional tests (a clear plus): add Vitest and `@vue/test-utils` and write
  - `rocketMapper` tests (null handling, cost parsing)
  - `format.ts` tests
  - store tests (filtering, `addRocket`, the fetch status changes with a mocked API)
- [x] Add a `SOLUTION.md` (README left as the assignment text) with how to run the app, the
  architecture overview, the decisions made (client-side filter, local-only add,
  id strategy) and any known limits.

---

## 6. Submission
1. [ ] Fork `allobankdev/allo-frontend-test` to your GitHub account and clone the fork.
2. [x] `git checkout -b feat/allo-spacex`. Make small, readable commits
   (`feat: rocket list`, `feat: filter`, `feat: add rocket`, `feat: detail page`, `chore: pinia`, …).
3. [ ] Push and open a **Pull Request** from your fork's `feat/allo-spacex` to the upstream `main`.
   In the PR description include a summary, screenshots (list, detail, loading, error,
   mobile) and how to run the app.
4. [ ] Fill in the submission form: https://forms.gle/YAbAQxPuJAdDYmRW7

---

## Suggested build order (each step is a commit)
1. Pinia setup, cleanup, config
2. Types, mapper, format helpers (+ tests)
3. API layer (`http.ts`, `rockets.ts`)
4. Rockets store
5. Shared state components + `RocketImage`
6. List page + `RocketCard`/`RocketList` (loading, error, success)
7. Filter
8. Detail page (cache-first, 404, retry)
9. Add rocket dialog
10. Responsive polish, page titles, 404 route
11. README/solution notes, lint, build, PR
