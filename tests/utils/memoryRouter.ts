import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from 'vue-router/auto-routes'

/** App routes on an in-memory history (no window.location coupling between tests). */
export function createMemoryRouter () {
  return createRouter({ history: createMemoryHistory(), routes })
}
