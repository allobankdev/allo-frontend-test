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

## Solution: SpaceX Rockets Explorer

A Vue 3 + TypeScript implementation of the assignment, built on top of the existing Vuetify starter.

### Tech stack

- Vue 3 (Composition API, `<script setup lang="ts">`)
- Vite + TypeScript (strict type-check via `vue-tsc`)
- Vuetify 3 for layout, cards, dialogs and forms
- Vue Router (explicit routes in `src/router/index.ts`, page components in `src/pages/`)
- Pinia for global state
- Axios for API requests

### Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # type-check + production build
npm run preview  # preview the production build
```

### Routes

| Route           | Page                          | Description                         |
| --------------- | ----------------------------- | ----------------------------------- |
| `/`             | `src/pages/index.vue`         | Rocket list, search and filters     |
| `/rockets/:id`  | `src/pages/rockets/[id].vue`  | Rocket detail                       |
| `/:pathMatch(.*)*` | `src/pages/[...path].vue`  | Not Found page with a back button   |

### Source structure

```
src/
  components/
    AddRocketModal.vue   # add-rocket dialog with validation
    RocketCard.vue       # list card with image fallback + custom badge
    StateFeedback.vue    # loading / error+retry / empty state
  pages/
    index.vue            # rocket list
    rockets/[id].vue     # rocket detail
    [...path].vue        # not found
  services/
    rocketApi.ts         # axios instance + API calls + error messages
  stores/
    rocketStore.ts       # Pinia store (rockets, loading, error, actions)
  types/
    rocket.ts            # Rocket / NewRocket interfaces
  utils/
    formatters.ts        # USD, date, image fallback helpers
```

### API

- Base URL: `https://lldev.thespacedevs.com/2.2.0` (dev host, not the rate-limited production host).
- List: `GET /config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20` -> `data.results`.
- Detail: `GET /config/launcher/:id/`.
- Responses are normalized in `rocketApi.ts`: `launch_cost` is converted to a number and `id` to a string so the rest of the app works with one consistent shape.

### Behaviour notes

- **Custom rockets** are stored in Pinia with `isCustom: true` and `id: custom-<timestamp>`. The detail page checks the store first, so custom rockets open without an API request (which would return 404). Because they live in memory, they disappear on a full page refresh; opening such a stale URL shows a clear message instead of calling the API.
- **Retry**: the list error state calls `fetchRockets()` again; the detail error state calls `loadRocket()` again.
- **Refetch safety**: `fetchRockets()` keeps locally added custom rockets when the API list is reloaded.
- **Null-safe fields**: missing image, description, cost, country or first-flight date are rendered with user-friendly fallbacks.
- **Image fallback**: `PLACEHOLDER_IMAGE` is a self-contained SVG data URI used both when `image_url` is `null` and when the image fails to load.
- **Responsive**: Vuetify grid on the list and detail screens; layout is usable on mobile and desktop.

### Verification done

- `npm install`, `npm run lint`, and `npm run build` (including `vue-tsc` type-check) succeed.
- API integration verified against the live dev host (13 SpaceX rockets).
- Null-data cases verified against rockets such as Starship V3 (`image_url: null`) and Starship (`maiden_flight: null`).
- Automated headless-Chrome smoke test (15 checks) covered: the 13-rocket list, real-time search, empty state, source filter, modal validation, adding a custom rocket, opening its detail with zero API calls, broken-image fallback, the stale custom URL case, null-field API detail, and both list/detail error states with Retry.

