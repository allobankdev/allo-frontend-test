/**
 * router/scroll.ts
 *
 * Where the page should be scrolled after a navigation.
 *
 *  - The first navigation (opening or reloading the app) always starts at the
 *    top. On a reload the browser hands vue-router the old scroll position
 *    (saved in `history.state` on `beforeunload`); using it would open the
 *    page part-way down.
 *  - Back / forward inside the app returns to where the user was, e.g. the
 *    same spot in the rocket grid.
 *  - Any other navigation starts at the top.
 */

import type { RouterScrollBehavior } from 'vue-router'

type SavedPosition = Parameters<RouterScrollBehavior>[2]

export function scrollPositionFor (isFirstNavigation: boolean, savedPosition: SavedPosition) {
  if (isFirstNavigation || !savedPosition) return { left: 0, top: 0 }
  return savedPosition
}
