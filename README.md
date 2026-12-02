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

## Implementation notes

[![CI](https://github.com/violiarns28/allo-frontend-test/actions/workflows/ci.yml/badge.svg)](https://github.com/violiarns28/allo-frontend-test/actions/workflows/ci.yml)
[![Deploy](https://github.com/violiarns28/allo-frontend-test/actions/workflows/deploy.yml/badge.svg)](https://github.com/violiarns28/allo-frontend-test/actions/workflows/deploy.yml)
[![Security](https://github.com/violiarns28/allo-frontend-test/actions/workflows/security.yml/badge.svg)](https://github.com/violiarns28/allo-frontend-test/actions/workflows/security.yml)

Live: https://violiarns28.github.io/allo-frontend-test/

### Run it

```bash
bun install
cp .env.example .env      # optional, defaults to the lldev host
bun run dev               # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `bun run build` | Type-check (vue-tsc) and production build |
| `bun run lint:check` | ESLint without fixing |
| `bun run test:unit` | Vitest unit + component tests (MSW-mocked API) |
| `bun run test:e2e` | Playwright: chromium, webkit, Pixel 7, iPhone 15 (mocked API) |
| `bun run test:e2e:live` | One smoke test against the real lldev API |
| `bun run bench:lh` | Lighthouse CI, mobile + desktop budgets |
| `bun run bench:bundle` | Gzip size per route, initial JS budget 200 KB |
| `bun run check:icons` | Fails if an icon bypasses `AppIcon` (and so would not animate) |

WebKit E2E on non-Ubuntu Linux: start `bun run e2e:webkit-server` (Docker) and run with `PW_WEBKIT_WS=ws://127.0.0.1:3123/`.

### CI/CD (GitHub Actions)

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `ci.yml` | PR, merge queue, manual, called by deploy | Lint, type-check, icon check; Vitest with coverage; build + bundle budget; Playwright on 4 projects (matrix); Lighthouse (report only); `ci-ok` aggregate gate |
| `deploy.yml` | push to `main` | Runs the full CI gate, builds with the Pages base path, adds a `404.html` SPA fallback, deploys to GitHub Pages |
| `security.yml` | PR, `main`, weekly | CodeQL (`security-extended`), dependency review (high severity, GPL/AGPL denied), actionlint + zizmor on workflows |
| `live-smoke.yml` | nightly, manual | Smoke test against the real lldev API; opens or updates an issue on failure |
| `dependabot.yml` | weekly | Grouped Bun and Actions updates, 7 day cooldown |

Conventions: actions pinned by full commit SHA, `permissions: {}` by default with per-job grants, `persist-credentials: false`, job timeouts, PR concurrency cancellation, frozen lockfile, shared setup in `.github/actions/`.

One-time repo setup: Settings > Pages > Source: **GitHub Actions**; branch protection on `main` requiring the `CI OK` and `CodeQL` checks.

Lint the workflows locally:

```bash
docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:1.7.12
docker run --rm -v "$PWD:/repo:ro" -w /repo ghcr.io/zizmorcore/zizmor:1.33.1 --offline .github
```

### Stack

Vue 3.5, Vuetify 4 ("Cosmic Explorer" dark theme by default, light and system selectable), vue-router 5 file-based routes, TanStack Vue Query 5, zod, VueUse, Vite 8, TypeScript 5.9. Fonts: Sora, Geist, Geist Mono (self-hosted via Fontsource). Icons: `@mdi/js` SVG, tree-shaken.

### Architecture

```
src/api/            fetch wrapper (typed errors, timeouts, 429 message), zod schemas, endpoints
src/features/rockets/
  model.ts          API -> Rocket mapper, every field nullable
  keys.ts           query key factory
  queries.ts        list, local rockets, detail (list cache as placeholder), prefetch
  mutations.ts      optimistic create with rollback
  filters.ts        pure parse / serialize / filter / sort of URL params
  useRocketFilters  composable binding filters to route.query
src/components/     app shell, rocket list, rocket detail, async states, illustrations
src/pages/          index (list), rockets/[id] (detail), [...path] (404)
src/router/         routes, scroll behaviour, View Transitions
```

**State management.** Server state lives in the TanStack Query cache. Rockets added by the user live in their own query key (`['rockets','local']`, never stale) so refetching the API never wipes them, and they are mirrored to `localStorage`. Filter state lives in the URL. No Pinia needed: each kind of state has one owner.

**Optimistic add.** `onMutate` cancels in-flight queries, snapshots the cache and inserts a pending card right away. The simulated create resolves about 700 ms later and the temp card is swapped for the saved one. On failure the card is rolled back and a toast offers Retry. Add `?failCreate=1` (dev only) to see the failure path.

**Shareable filters.** `q`, `family`, `status`, `reusable`, `has` and `sort` are URL params. Defaults are left out, invalid values are ignored, and typing is debounced and uses `replace` so it doesn't flood history.

**UI states.** Skeletons match the final layout (CLS about 0.005). Errors show a message and a Retry button. Missing cost, first flight or image show clear fallback text or an illustration instead of being hidden.

**Responsive.** Every screen and overlay works from 160px wide up, checked by `e2e/responsive-matrix.spec.ts` across 14 sizes. Phones (below 600px, or landscape touch) get the theme options behind a menu button.

**Forms.** Required fields carry an asterisk that stays out of the accessible name. First flight can be typed as `YYYY-MM-DD` or picked from the app's own calendar (`CalendarPicker`), which follows the W3C date picker dialog keyboard pattern and looks the same in every browser.

**Icons.** Every icon goes through `AppIcon`: it animates when it appears and again on hover or focus. Nothing loops except loading indicators.

**Motion.** View Transitions morph the card image and name into the detail hero, and the theme switch uses a circular reveal. Card lists animate on enter and on reorder, and every control has hover, press and focus states. All motion is turned off under `prefers-reduced-motion`.

### Quality results (latest run)

- Unit/component: 178 passing; coverage on `src/api`, `src/features`, `src/lib`: 97% lines, 89% branches.
- E2E: 51 specs per browser project, including axe WCAG 2.1 AA checks in light and dark. Chromium and Pixel 7: 100 passed, 2 skipped (phone-only / desktop-only).
- Lighthouse desktop: 96 perf on `/` and 100 on `/rockets/164`. Accessibility and best practices 95 to 100.
- Lighthouse mobile: 80 perf on `/` and 78 on `/rockets/164`. Most of the remaining cost is client-side rendering on a throttled CPU.
- Initial JS: about 171 KB gzip.

### Contributing

Work happens on short lived topic branches cut from `feat/allo-spacex`, one pull request per logical change.

- **Branches:** `<type>/<kebab-scope>`, for example `feat/rocket-list`, `fix/dialog-focus`, `ci/github-actions`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) with a scope, imperative subject under 72 characters, body for the why: `feat(rockets): add optimistic create mutation with rollback`.
- **Types:** `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `build`, `ci`, `chore`.
- **Pull requests:** fill in the template, keep them small and green (`lint:check`, `type-check`, `test:unit`), merge with a merge commit so the individual commits stay readable.
- **Reviews:** `CODEOWNERS` requests review automatically; CI must report `CI OK` before merging.
