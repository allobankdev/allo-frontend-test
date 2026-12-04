# SpaceX Rockets Explorer — Solution Notes

A two-screen **Vue 3 + Vuetify 3 + TypeScript + Pinia** web application built on the **Launch Library 2 API (v2.2.0, `lldev.thespacedevs.com`)**.

---

## Features & Architecture

- **Two Screens (File-Based Routing via `unplugin-vue-router`):**
  - `/` ([src/pages/index.vue](src/pages/index.vue)): Responsive rocket grid showing image, name, status badges, and truncated description, with client-side filtering and an **Add Rocket** modal.
  - `/rockets/:id` ([src/pages/rockets/[id].vue](src/pages/rockets/[id].vue)): Detail view showing image, name, description, cost per launch (`launch_cost`), country (`manufacturer.country_code`), and first flight (`maiden_flight`), plus fallback 404 handling ([src/pages/[...path].vue](src/pages/[...path].vue)).
- **State Management (Pinia — [src/stores/rocketStore.ts](src/stores/rocketStore.ts)):**
  - Caches list and detail responses to stay well within Launch Library 2 rate limits.
  - Persists user-created rockets (`local-<uuid>`) in `sessionStorage` so navigating to `/rockets/local-...` or refreshing never triggers a failing API call.
- **URL-Synced Filters & Sorting:**
  - Search by name/description/country, filter by operational status (`All`, `Active`, `Retired`), toggle **Known launch cost only**, and sort (`Default`, `Name A–Z`, `Cost Low–High`, `First Flight Newest`) — all synced to URL query parameters (`?q=&status=&knownCost=&sort=`).
- **Resilient Missing-Data & Async State Handling:**
  - Dedicated DTO normalizer ([src/services/rocketApi.ts](src/services/rocketApi.ts)) handles nullable `image_url`, `launch_cost` (string/number/null), `maiden_flight`, `manufacturer.country_code`, and `description`, with `AbortSignal` cancellation on unmount and explicit HTTP `429` error messaging.
  - [RocketImage.vue](src/components/RocketImage.vue) renders a styled aerospace placeholder whenever `image_url` is missing or fails to load.
  - [StateFeedback.vue](src/components/StateFeedback.vue) provides consistent **Loading** skeletons, **Error + Retry** alerts, and **Empty Filter** states.
- **Configurable API Host:** Optional `VITE_LL2_API_BASE_URL` override (see [.env.example](.env.example)).

---

## Running Locally

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Verification Commands

```bash
pnpm test         # Unit & component tests (Vitest + @vue/test-utils)
pnpm type-check   # vue-tsc strict TypeScript check
pnpm lint         # ESLint (eslint-plugin-vue flat/recommended)
pnpm build        # Type-check + production Vite bundle
```
