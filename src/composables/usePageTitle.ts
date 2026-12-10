/**
 * composables/usePageTitle.ts
 *
 * Sets the browser tab title, and updates it when the value changes (e.g. once a rocket loads).
 */

import { toValue, watchEffect, type MaybeRefOrGetter } from 'vue'

const APP_NAME = 'SpaceX Rockets'

export function usePageTitle (title: MaybeRefOrGetter<string | null>) {
  watchEffect(() => {
    const pageTitle = toValue(title)
    document.title = pageTitle ? `${pageTitle} · ${APP_NAME}` : APP_NAME
  })
}
