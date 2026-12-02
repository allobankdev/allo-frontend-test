# Submission — Rocket Catalog

Solution for the Allo Bank frontend assignment. The requirements themselves are
in [`README.md`](../README.md); this document covers how to run the app and why
it is built the way it is.

Branch: `feat/rocket-catalog`

## Running it

Requires Node 20 or newer (developed on 22).

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # type-check, then production build
npm run lint     # eslint
```

No environment variables and no API key — the Launch Library 2 development host
is open.

## Structure

```
src/
  services/rocketApi.ts   the only module that calls fetch
  types/rocket.ts         the Rocket model and the mapper from the API payload
  stores/rockets.ts       Pinia store: list, added rockets, filter, statuses
  pages/                  one file per route (file-based routing)
  components/             presentational pieces; none of them fetch
  utils/format.ts         currency, date and truncation helpers
  constants/countries.ts  country options for the add form
```

Data flows one way. `rocketApi` returns domain models rather than raw payloads,
the store holds them, components read the store. Nothing above the service layer
knows Launch Library 2 exists, so an upstream change to the payload is absorbed
in `types/rocket.ts` alone — that is the point of having a mapper rather than
passing the response through.

## How the requirements are met

### Rocket list and detail

Two screens, as the brief specifies. `unplugin-vue-router` generates the routes
from `src/pages`, giving `/` and `/rockets/:id`.

Opening a detail URL directly works: the store resolves that rocket on its own
rather than depending on the list having been visited. If the list is already in
memory it is served from there instead of refetching, which matters because the
API allows 15 requests an hour.

### Filter

Case-insensitive match on the rocket name, computed in the store. It filters the
combined list, so a rocket added in-app is searchable immediately.

A filter that matches nothing is not a failure, so it gets its own empty state
with a button to clear the filter — not the error state, which offers a retry
that would be meaningless here.

### Adding a rocket

The API is read-only. `OPTIONS` on the endpoint replies `allow: GET`, and
`POST`/`PUT`/`PATCH`/`DELETE` all return 403. So a new rocket is pushed into a
separate `addedRockets` list in the store rather than posted anywhere.

Two decisions follow from that:

- **Kept apart from the fetched list.** If added rockets shared one array with
  API data, a refetch would silently discard them.
- **Negative ids.** Upstream ids are positive, so counting down from `-1` cannot
  collide with one.

Every field in the form is optional, including the name. That is deliberate: a
rocket saved with fields left blank is exactly the sparse record the two screens
have to handle, so the form can produce one and the missing-data handling can be
exercised without waiting for the right rocket to come back from the API.

The image is a URL rather than an upload. The brief's field table maps the image
to `image_url`, and with a read-only API an uploaded file would have nowhere to
go.

### State management

Pinia, in setup-store form. The store owns the list, the added rockets, the
filter, and a status for each screen. Components hold no data of their own.

The list and the detail screen carry **separate** statuses. Sharing one would
mean a failed detail fetch blanking a list that had loaded perfectly well.

### Lifecycles

- The list fetches `onMounted`, but only when the store is not already
  populated, so returning from a detail screen does not refetch.
- The detail screen fetches `onMounted` and `watch`es the route id, because
  moving between two rockets reuses the same component instance — without the
  watcher the screen would keep showing the first rocket.
- The add dialog resets its form on close rather than on open, so the fields do
  not visibly clear while the closing animation is still running.

### UI states

| State | Component | Note |
| --- | --- | --- |
| Loading | `StateLoading` | Skeletons shaped like the card grid, so the layout does not jump when real data arrives |
| Error | `StateError` | Always offers a retry |
| Empty | `StateEmpty` | A filter matching nothing, or an address with no rocket behind it |
| Success | the list / detail screens | — |

The retry is not decoration: the upstream host sits behind Cloudflare and
returns intermittent 5xx responses that usually clear on a second attempt.

Every failure — network, HTTP status, unparseable body — is translated into a
single `RocketApiError` in the service layer, so the store has one error type to
handle and the user never sees a raw exception.

### Missing data

Absent values become `null` in the mapper, including strings that arrive empty
or whitespace-only, so each component has exactly one thing to check. Every
nullable field has a defined rendering rather than a blank space.

All three cases occur in the live data, so none of this is hypothetical:

| Missing field | Rockets affected |
| --- | --- |
| `image_url` | Starship V3 |
| `launch_cost` | 6 of 13 |
| `maiden_flight` | Starship, Super Heavy Prototype |

`RocketImage` keeps "still loading" and "there is no image" apart. They used to
share one icon, which made a rocket with no picture look like a card stuck
mid-load. It also covers a third case the form makes reachable: a URL that is
well-formed but does not resolve to an image.

## Two scaffold fixes

Both were pre-existing in the template, and both broke `npm run build` — which
runs `type-check` before `build-only`, so `vue-tsc` failing fails the whole
command even though `vite build` succeeds on its own.

- **`src/router/index.ts`** imported `createRouter` from `vue-router/auto`. In
  this version of `unplugin-vue-router` that file is a declaration-only stub, so
  `vue-tsc` rejects it as "not a module", which in turn left the `onError`
  parameters as implicit `any`. It now imports from `vue-router`; the generated
  routes still come from `vue-router/auto-routes`.
- **`@tsconfig/node22`** is pinned to `22.0.1`. From `22.0.2` it requires
  `lib: ["es2024"]`, which the pinned TypeScript 5.6 does not recognise
  (`TS6046`). Pinning the config is the smaller change; upgrading TypeScript
  works too.

The unused `HelloWorld.vue` and the two logo assets it referenced were removed.

## Notes and limitations

- **Added rockets do not survive a refresh.** State is in memory only. Since
  they exist nowhere upstream, persisting them would mean choosing a storage
  story the brief does not ask for.
- **Country list is hardcoded.** The API exposes no country endpoint, so
  `constants/countries.ts` holds the nations with orbital launch capability.
- **Development host.** `lldev.thespacedevs.com` as the brief instructs. The
  production host throttles aggressively at 15 requests an hour.
- **No tests.** The brief does not ask for them and lists no testing
  requirement; the effort went to the structure instead, as it asks.
