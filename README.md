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

## Solution

### Getting started

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # type-check + production build
    npm run lint

### Tech stack
Vue 3 (Composition API, `<script setup>`) · TypeScript · Vuetify 3 · Pinia · Vue Router with file-based routes (`unplugin-vue-router`).

### Project structure

| Path | Responsibility |
| ---- | -------------- |
| `src/services/rocketApi.ts` | Launch Library 2 client + mapper from API DTO to the `Rocket` domain model |
| `src/types/rocket.ts` | Domain types (missing values are typed as `null`) |
| `src/stores/rockets.ts` | Pinia store: API rockets, user-added rockets, list status, filters |
| `src/composables/useRocketDetail.ts` | Detail page loading state, reacts to `:id` changes, aborts on unmount |
| `src/pages/index.vue` | Rocket list screen (`/`) |
| `src/pages/rockets/[id].vue` | Rocket detail screen (`/rockets/:id`) |
| `src/pages/[...path].vue` | 404 page |
| `src/components/` | `RocketCard`, `RocketFilters`, `RocketFormDialog`, `RocketImage`, … |
| `src/components/states/` | Reusable `LoadingState`, `ErrorState` (with retry), `EmptyState` |
| `src/utils/format.ts` | Currency / date / fallback formatting |

### Notes
- **Missing data:** image falls back to a placeholder (also when the URL fails to load); cost, country and first flight show `N/A`.
- **Filtering** is done client-side (search by name/description, family, active status). Filters live in the store, so they are kept when going to a detail page and back.
- **Add rocket:** the API is read-only, so new rockets are kept in the store and persisted to `localStorage`. They open in the detail screen like any other rocket.
- **Fewer API calls:** the list is fetched once and reused; the detail screen only calls the single-rocket endpoint when the rocket is not in the store yet (e.g. opening a detail URL directly).
