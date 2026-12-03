/**
 * config.ts
 *
 * App-wide constants. The API base URL can be overridden at build time with
 * `VITE_API_BASE_URL` (for example to point at the production host).
 */

// `||` (not `??`) so an empty value, e.g. an unset compose build arg, also falls back.
// `lldev` serves the same data as production with a far more generous rate limit.
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'https://lldev.thespacedevs.com/2.2.0'

export const ROCKET_MANUFACTURER = 'SpaceX'

// The default page size is 10; SpaceX has 13 rockets, so ask for one page of 20.
export const ROCKET_LIST_LIMIT = 20

export const APP_TITLE = 'SpaceX Rockets'

// Prefix for rockets created in the app, so their ids never clash with API ids.
export const LOCAL_ROCKET_ID_PREFIX = 'local-'
