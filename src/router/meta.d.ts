import 'vue-router'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    /** Browser-tab title for the route; the app name is appended. */
    title?: string
  }
}
