# SpaceX Rockets
 
Frontend technical assignment for Allo Bank. A small app with two screens: a
rocket list (search, add) and a rocket detail page, backed by the
[Launch Library 2 API](https://thespacedevs.com/llapi).
 
## Getting started
 
```bash
npm install
npm run dev      # http://localhost:3000
npm run test     # unit tests (Vitest)
npm run lint     # ESLint
npm run build    # type-check + production build
```
 
## Tech stack
 
- Vue 3 (`<script setup>`) + TypeScript
- Vuetify 3 for UI components
- Pinia for state management
- Vue Router for routing
- Axios for HTTP
- Vitest for unit tests
 
## Features
 
- Rocket list with image, name, and description
- Search by name or description
- Add a rocket (client-side only, the API is read-only)
- Rocket detail: image, name, description, cost per launch, country, first flight
- Loading, error with retry, and success states on both screens
- Graceful fallbacks when `image_url`, `launch_cost`, `maiden_flight`, or other fields are missing
- Responsive layout
 
## Project structure
 
```
src/
├── components/   Reusable UI: RocketCard, RocketImage, RocketFilter,
│                 AddRocketDialog, AsyncState (loading / error / retry wrapper)
├── pages/        index.vue (list), rockets/[id].vue (detail)
├── router/       Route definitions
├── services/     api.ts (axios instance), rocketService.ts (API calls)
├── stores/       rocketStore.ts (Pinia)
├── types/        API and payload types
└── utils/        format.ts (currency, date, fallback helpers)
```
 
## Key decisions
 
- **API host and version**: uses `lldev.thespacedevs.com/2.2.0`, as required.
  The dev host has a far more generous rate limit than the production host
  (15 requests/hour for anonymous users).
- **Store as cache**: the list request already uses `mode=detailed`, so it
  returns every field the detail page needs. The detail page reads from the
  store first and only calls `GET /config/launcher/:id/` when the rocket is not
  cached (for example, after a hard refresh on a detail URL). This saves
  requests against the rate limit.
- **User-added rockets live separately**: they are kept in `localRockets`,
  apart from `apiRockets`, so retrying or refetching never wipes them. They get
  negative ids to avoid clashing with API ids.
- **Missing data**: all fields are typed as nullable and rendered through
  `utils/format.ts`, which returns a single "Not available" fallback. Missing
  images show a placeholder icon, including when an image URL fails to load.
- **`launch_cost` type**: the API returns it as a string (for example
  `"52000000"`), while rockets added in the form use a number, so the type is
  `string | number | null` and formatting converts with `Number()`.
- **Shared async UI**: `AsyncState` handles loading, error, and retry once, and
  is reused by both pages.
- **Dates**: formatted in UTC so a date-only value such as `2018-05-11` never
  shifts a day in other time zones.
 
## Testing
 
Unit tests live next to the code they cover (`*.spec.ts`):
 
- `src/utils/format.spec.ts`: currency, date, and fallback formatting, including
  null, empty, and invalid input
- `src/stores/rocketStore.spec.ts`: loading, error and retry, adding rockets,
  filtering, and the cache-then-API lookup (the service layer is mocked)