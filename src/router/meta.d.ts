import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** Document title segment, rendered as "<title> | Allo Rockets". */
    title?: string
  }
}

export {}
