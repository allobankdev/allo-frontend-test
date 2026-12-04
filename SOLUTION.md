# Solution: SpaceX Rockets

A Vue 3 + Vuetify 3 + TypeScript app with two screens, a rocket list and a
rocket detail page, built on the Launch Library 2 API (v2.2.0).

**Live demo:** https://tomipanggabeanjob.github.io/allo-frontend-test/ (GitHub Pages, built from this branch with the image proxy turned on)

## Running it

### With Docker Compose (recommended)

```bash
docker compose up --build            # production build served by nginx
# open http://localhost:8080
```

The image build runs the unit tests and the type-check before bundling, so a
broken build never produces an image.

Development server with hot reload:

```bash
docker compose --profile dev up dev  # Vite dev server
# open http://localhost:3000
```

Options (environment variables, or a `.env` file next to `docker-compose.yml`; see `.env.example`):

| Variable            | Default                                 | Used for                        |
| ------------------- | --------------------------------------- | ------------------------------- |
| `WEB_PORT`          | `8080`                                  | Host port of the nginx service  |
| `DEV_PORT`          | `3000`                                  | Host port of the dev service    |
| `VITE_API_BASE_URL` | `https://lldev.thespacedevs.com/2.2.0`  | API host, baked in at build time |
| `VITE_IMAGE_PROXY_URL` | empty (images load directly) | Optional image proxy, e.g. `https://images.weserv.nl/?w=800&url=`; see Known limits |

Stop with `docker compose down`.

### Without Docker (Node 22)

```bash
npm ci
npm run dev        # http://localhost:3000
npm run test       # unit + component tests (Vitest)
npm run lint
npm run build      # type-check + production bundle
```

## Features

| Requirement | How it is done |
| --- | --- |
| Rocket list (image, name, description) | Card grid. Each card shows the first flight year, a status chip (Active / Inactive / Retired / Local), the country flag and the cost per launch ("Cost N/A" when unknown). Descriptions are cut to 3 lines. |
| Filter | Search on name and description (debounced; name matches are listed first), and sorting (name, first flight oldest or newest, cost highest or lowest first; unknown values always last). A **Filter sidebar** (left; slides over the page on mobile) adds status checkboxes (Active / Inactive / Retired / Local), country checkboxes with flags, a first-flight year range, a cost range slider ($0M–$9,999M) and rocket type checkboxes (Falcon / Starship / Super Heavy). Every change updates the grid at once. Opening the app always starts with every filter and sort at its default, so all rockets show; filters are kept when going to a detail page and back. All filtering runs on the client, so it makes no API calls. |
| Add a rocket | Dialog with validation, a country select with flags and a rocket type select. The rocket is added to the top of the store's list with an id like `local-<uuid>`, so it can never clash with an API id. It works with filters and has its own detail page. |
| Rocket detail | `/rockets/:id` shows a **photo gallery** (swipe on touch screens, arrows, ←/→ keys, a "2 / 8" counter and thumbnails), name, description, cost per launch, country and first flight. Rockets already in the list open with no request. A direct visit or refresh fetches the single rocket. |
| Missing data | Nulls are handled once in the mapper and in the formatters ("Not available", "Unknown", "No description available."). A missing, broken or stalled image shows a placeholder of the same size. |
| Loading / Fail + Retry / Success | Skeleton cards or a spinner while loading, an error panel with **Retry** on both screens, and an empty state when a filter matches nothing. An unknown id shows "Rocket not found" instead of a retry. |
| Responsive | 1 / 2 / 3 / 4 columns by breakpoint. The detail page stacks on mobile, and the add dialog is full screen on small screens. |
| Scrolling | The page header (title, rocket count, Filter and Add rocket buttons) sticks to the top of the screen while scrolling. A round amber arrow button (no text; named "Go to top of page" for screen readers) appears at the bottom right once the page is scrolled down 300px, and scrolls smoothly back to the top. Opening or reloading a page always starts at the top; Back returns to the same spot in the grid. |

## Architecture

```
src/
  config.ts              API host and constants
  api/http.ts            fetch wrapper: base URL, JSON, typed ApiError (not-found / rate-limited / network / aborted), AbortSignal
  api/rockets.ts         getRockets(), getRocketById(): return domain models
  api/wikipedia.ts       getArticlePhotos(): extra gallery photos from a Wikipedia article
  types/rocket.ts        API DTO types + the app's Rocket model
  utils/rocketMapper.ts  DTO -> Rocket; the only place that knows API field names
  utils/format.ts        currency / date / country formatters with fallbacks
  utils/rocketGallery.ts which article per rocket, which files are photos, gallery order
  stores/rockets.ts      Pinia store: list, detail cache, gallery photos, local rockets, filters, request status
  components/common/     LoadingState, ErrorState, EmptyState, RocketImage (shared by both screens)
  components/rocket/     RocketCard, RocketList, RocketListSkeleton, RocketFilterBar, AddRocketDialog, RocketDetail, RocketGallery
  pages/                 file-based routes: index.vue, rockets/[id].vue, [...path].vue (404)
```

Data flows in one direction: **API → mapper → store → page → presentational
components**. Pages handle the route, the store and the lifecycle. Components get
props, emit events and never call the API.

### Lifecycle use
- List page: `onMounted` loads the list. The store skips the request if the list
  is already loaded, so coming back from a detail page is instant.
- Detail page: a `watch` on the route id with `immediate: true` loads on the
  first render and again when the id changes while the page is reused.
- Both pages abort their in-flight request in `onBeforeUnmount`. An aborted list
  request puts the store back to `idle` instead of `error`.
- `RocketFilterBar` and `RocketImage` clear their timers in `onBeforeUnmount`.

### Decisions
- **Status.** The API only has `active`, so the app derives three statuses:
  **Active** = active and has flown, **Inactive** = active but not flown yet
  (e.g. Starship, Super Heavy Prototype), **Retired** = no longer active.
  The status filter adds **Local** for rockets added in the app; they are
  filtered as Local only, since their real status is unknown.
- **Rocket type** comes from the name first, then the API's `family`, because
  the API puts "Super Heavy Prototype" in the Starship family.
- **Year and cost filters**, once narrowed, keep only rockets whose value is
  known; at their defaults they keep every rocket.
- **Flags** are SVGs from `flag-icons`, bundled with the app, because Windows
  does not draw flag emoji.
- **Filtering on the client.** All 13 rockets come in one request, and the API
  allows few requests per hour.
- **Local rockets are kept in memory only**, as the assignment says. After a full
  reload their detail URL shows "Rocket not found".
- **`launch_cost` is parsed** from the API's numeric string into a number, so
  it can be formatted as currency (`$52M`).
- **Country** is shown as flag + name + code, e.g. "United States (USA)", from
  the country list in `src/constants/countries.ts`.
- **Gallery photos.** Launch Library has one image per rocket, so the detail
  gallery adds photos from the Wikipedia article on the rocket family (Falcon 1,
  Falcon 9, Falcon Heavy, Starship, Super Heavy). Only JPEG photos are used
  (no logos, patches, diagrams, 3D models or portraits), at most 8, with the
  API image first. Each article is fetched once and cached in the store. Every
  Wikipedia photo shows its caption and a link to its Wikimedia Commons page
  (required by their licences). If Wikipedia cannot be reached, or a photo fails
  to load, the gallery shows what did load. Rockets added in the app show only
  their own image, and a rocket with no API image (Starship V3) keeps the
  "No image available" placeholder, as on its card, instead of photos of another rocket.
- **Images** time out after 15 s and fall back to the placeholder, so a stalled
  image host never leaves a spinner running forever.

## Tests

`npm run test` runs 93 tests (Vitest + Vue Test Utils):
- `rocketMapper`: null handling, cost parsing, local rocket creation
- `format`: currency, dates, countries, fallbacks
- `rocketStatus` and `detectRocketType`: status rules and rocket type detection
- `image`: optional image proxy URL building (Wikimedia photos are never proxied)
- `rocketGallery`: article per rocket, photo filter, gallery order and limit
- `http`: URL building and error mapping (404, 429, 5xx, network, abort)
- `rockets` store: search, status, country, year, cost and type filters, sorting both ways, fetch status changes, retry, abort,
  adding rockets, detail look-up order (list → cache → API, local ids)
- `RocketCard`: a chip for every status, the flag and cost next to it, and a missing country or cost
- `RocketGallery`: counter, thumbnails, arrow keys with wrap-around, failed photos left out, single photo
- `RocketDetail`: renders all fields, and never shows `null` / `NaN` / `Invalid Date`
- `ScrollToTopButton`: hidden at the top, shown after scrolling down, scrolls to the top, removes its scroll listener
- `router/scroll`: the first load or a reload starts at the top, Back/Forward keeps the saved spot

## Known limits
- Added rockets disappear on page reload (by design; the API is read-only).
- Images come from `thespacedevs-dev.nyc3.digitaloceanspaces.com`. Some
  networks (for example some ISPs) block that host, and then every card shows
  the "No image available" placeholder. To fix this, set
  `VITE_IMAGE_PROXY_URL=https://images.weserv.nl/?w=800&url=` in `.env` and
  rebuild. Images then load through the public weserv.nl proxy, which also
  resizes them to 800 px wide. This is off by default so images load straight
  from the API's URLs.
- Gallery photos come from Wikipedia at run time, so they can change when the
  articles change.

## Screenshots

| List with filter sidebar | Sidebar filters (Active + Falcon) | Search + Sort by |
| --- | --- | --- |
| ![List](docs/screenshots/01-list.png) | ![Sidebar filters](docs/screenshots/02-sidebar-filters.png) | ![Search and sort](docs/screenshots/03-search-and-sort.png) |

| Detail | Detail with missing data | Add rocket: country with flags |
| --- | --- | --- |
| ![Detail](docs/screenshots/04-detail.png) | ![Missing data](docs/screenshots/05-detail-missing-data.png) | ![Country select](docs/screenshots/06-add-rocket-country.png) |

| Add rocket: filled in | Added rocket (Local) | Mobile list |
| --- | --- | --- |
| ![Add rocket](docs/screenshots/07-add-rocket.png) | ![Added rocket](docs/screenshots/08-added-rocket.png) | ![Mobile list](docs/screenshots/09-mobile-list.png) |

| Mobile filter drawer | Mobile loading | Mobile error + retry |
| --- | --- | --- |
| ![Mobile filter](docs/screenshots/10-mobile-filter.png) | ![Loading](docs/screenshots/11-mobile-loading.png) | ![Error](docs/screenshots/12-mobile-error-retry.png) |

| Scrolled: sticky header + go-to-top button |
| --- |
| ![Sticky header and go-to-top button](docs/screenshots/13-scrolled-sticky-header.png) |
