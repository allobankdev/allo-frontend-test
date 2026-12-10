# Allo Bank Frontend Technical Assignment

In this assignment, you’re assigned to create a website that displays rockets. This website only has two screens: rocket list screen and rocket detail screen. Here are the requirements:

### Functional Requirements
- As a user, I want to see a list of rockets in the rocket list screen (Show each rocket image, rocket name, and rocket description)
- As a user, I want to be able to filter the rockets in the rocket list screen
- As a user, I want to be able to add the new rocket in the rocket list screen (the API is read-only, so the new rocket only needs to appear in the running app)
- As a user, I want to be able to see the rocket detail by clicking a rocket in the rocket list screen (Show rocket image, rocket name, rocket description, cost per launch, country, first flight)
- As a user, I want both screens to still display correctly when some rocket data is missing

### API

Use the Launch Library 2 API by The Space Devs for rocket data.
Docs: https://thespacedevs.com/llapi

Rocket list (returns all 13 SpaceX rockets in a single request):

    GET https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20

Single rocket:

    GET https://lldev.thespacedevs.com/2.2.0/config/launcher/:id/

`mode=detailed` is required — without it the response omits `description`
and the other detail fields. `limit=20` is required too — the default page size
is 10, so without it you get 10 rockets and a `next` page instead of all 13.

**API version:** use `2.2.0` as shown above. The docs site now showcases
`2.3.0`, but `2.2.0` is still live with no announced end-of-life, and the field
names in the table below are the `2.2.0` ones. Don't migrate: `2.3.0` renames
the endpoint to `/2.3.0/launcher_configurations/` and moves several of these
fields (`image_url` becomes `image.image_url`, `manufacturer.country_code`
becomes a `manufacturer.country` array). Both versions return the same 13
rockets.

| Requirement      | Field                              |
| ---------------- | ---------------------------------- |
| rocket image     | `image_url`                        |
| rocket name      | `full_name`                        |
| description      | `description`                      |
| cost per launch  | `launch_cost`                      |
| country          | `manufacturer.country_code`        |
| first flight     | `maiden_flight`                    |

**Rate limit:** the API allows 15 requests/hour for anonymous users. Use the
`lldev.thespacedevs.com` host shown above during development — it serves the
same data with a far more generous limit. The production host,
`ll.thespacedevs.com`, will throttle you quickly.

Note that some rockets have missing values for `launch_cost`, `maiden_flight`,
and `image_url`.

### Non-Functional Requirements
- Use the Launch Library 2 API (see the API section above) for getting the rocket data
- Implement routers
- Implement state management
- Implement lifecycles
- Create components based will be + points
- UI states (Loading, Fail/Retry, and Success)
- Show loading when waiting response from API
- If an error occurred, user can retry by pressing retry button
- Show result when get response from API

### Nice to have characteristics
Responsive design
You don’t need to worry about the detailed design, we’re not interested in your artistic prowess (for now), put your efforts on creating a readable/clean/maintainable source code.

### Submission

1.  **Fork** this repository.

2.  Implement your solution on a dedicated feature branch (e.g., `feat/allo-spacex`).

3.  When complete, submit your solution via a **Pull Request (PR)** back to the main repository.
   
4.  Please complete the form to submit your technical test: [Click Here](https://forms.gle/YAbAQxPuJAdDYmRW7)

Good luck with your assignment! Don't hesitate to contact us if you have any questions about the assignment process.

---

## Solution: SpaceX Fleet Registry

Implementation of the assignment on branch `feat/allo-spacex`.

### Stack

Vue 3.4 (Composition API, `<script setup lang="ts">`), TypeScript 5.6, Vite 5.4, Vuetify 3, Pinia 3, Vue Router 4 with `unplugin-vue-router` (file-based routes), Vitest 3 + `@vue/test-utils` + jsdom.

### Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm test
npm run build    # vue-tsc --build --force && vite build
```

### Rate-limit protection

The Launch Library 2 anonymous quota is small, so the app and the development workflow are built around minimizing requests:

1. `API_BASE_URL` is locked to `https://lldev.thespacedevs.com/2.2.0` in `src/services/rocketService.ts`.
2. The list is fetched with the API page size (`limit=10`) and the service follows `next` until all 13 SpaceX rockets are loaded. That is **2 requests per session**; the UI then paginates 10 per page in memory.
3. `fetchRockets` deduplicates in-flight requests and skips fetching when data is already loaded.
4. Search, Manufacturer, Reusable, Status, and Families filters are client-side through a Pinia getter, so typing or changing a filter never calls the API.
5. `resolveRocketById` reads from the store first. A network fallback happens only on direct URL or hard refresh. Custom `custom-*` ids never touch the API.
6. Manual refresh failure keeps the existing list and shows a snackbar instead of clearing the screen.
7. `VITE_USE_MOCK_API=true` in `.env.local` serves `src/services/__fixtures__/launchers.fixture.ts` with a 400 ms delay. UI work and Playwright checks run with 0 API requests. Default is `false`.

Tests never touch the network: `rocketService` is mocked and the same fixture is reused.

### Architecture

```text
src/
├── components/
│   ├── common/AsyncStateView.vue      # loading / error+retry / empty / success
│   └── rockets/
│       ├── RocketCard.vue
│       ├── RocketFilterBar.vue
│       └── AddRocketDialog.vue
├── composables/useImageFallback.ts    # shared image fallback for card + detail
├── pages/
│   ├── index.vue                      # /
│   └── rockets/[id].vue               # /rockets/:id
├── services/
│   ├── rocketService.ts               # HTTP, timeout, error mapping, mock flag
│   └── __fixtures__/launchers.fixture.ts
├── stores/rocketStore.ts              # state, getters, actions, dedup
├── types/rocket.ts                    # raw DTO + normalized domain model
└── utils/
    ├── rocketMapper.ts                # null handling, USD/date formatting
    └── rocketValidation.ts            # form rules + payload normalization
```

### Visual direction

The interface uses a white surface, black ink, a red `#D5001C` accent, 2px radius, uppercase micro-labels, and full-bleed imagery. The layout borrows the editorial rhythm of Porsche.com (large headline, image-led cards, full-bleed detail hero) without copying its font, logo, or assets, and every breakpoint is responsive.

### Manual verification (quota-aware)

| Check | Result |
| --- | --- |
| Initial load (mock) | 10 of 13 cards on page 1, page 2 shows 3, 0 console errors |
| Filters | Manufacturer `SpaceX` 12, Families `Starship` 4, Reusable `Expendable` 2, Status `Active` 5, search `falcon` 8, 0 API requests |
| Pagination | `Showing 1–10 of 13` then `Showing 11–13 of 13`, page resets on filter change |
| Add button | placed in the page header, outside the filter section |
| Card metadata | manufacturer, family, description, reusability and status rendered |
| Add custom rocket | appears first with `Custom` badge, opens `/rockets/custom-...`, 0 API requests |
| Back navigation | custom rocket still present, no refetch |
| Detail from list | cost, country, first flight, family, manufacturer, reusable, status; no extra request |
| Null data | `Undisclosed / N/A` and `TBA / Not yet flown`, no `null`/`NaN` |
| Error + retry | request aborted via Playwright route, error alert shown, Retry recovers |
| Keyboard | cards reachable with Tab, 2px red focus ring, Enter opens detail, Escape closes dialog |
| Responsive | no horizontal overflow at 375, 768, 1280 px |
| Live integration | exactly 2 API requests: page 1 and `next`; Falcon 9 cost renders `$52,000,000` |

### Trade-offs

- `launch_cost` is a numeric **string** in API v2.2.0; the mapper parses it. The live Falcon 9 value is `52000000`, not the `67000000` used in the PRD sample.
- API v2.2.0 has no `status` or `families` field for these launchers; the UI derives Status from `active` and Families from `family`.
- The API query stays SpaceX-only, so the Manufacturer filter effectively offers `SpaceX` plus `Custom` and `Unknown` entries.
- All pages are fetched eagerly (2 requests) so filters and pagination stay correct and never refetch. Lazy page fetching would save one request but break filtering across pages.
- `formattedLaunchCost` and `formattedMaidenFlight` live on the domain model because the PRD contract requires them. For a larger app they would be derived in the view layer.
- Custom rockets survive a successful refresh (API entries are replaced, `isCustom` entries stay).
- The app bar shows `0 VEHICLES` on a direct detail URL until the list is loaded, because fetching the list there would spend a request.
- The Add dialog is closable with Escape and outside click for accessibility; `persistent` is intentionally not used.
- `vue-router` is pinned to `4.4.5` because `unplugin-vue-router@0.10` types break on 4.5+.
- Dev server port stays `3000` from the scaffold, not `5173` as written in the PRD test cases.

