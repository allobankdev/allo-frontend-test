import { useEventListener } from '@vueuse/core'
import { readonly, shallowRef } from 'vue'

/** Phones, portrait or landscape. */
export const PHONE_QUERY = '(max-width: 599.98px), (max-height: 500px) and (pointer: coarse)'

/**
 * Reactive phone check that is already right on the first render. VueUse
 * useMediaQuery reports false until mounted, which would paint the desktop
 * header first and swap it on every phone load.
 */
export function useIsPhone () {
  const query = typeof window.matchMedia === 'function' ? window.matchMedia(PHONE_QUERY) : null
  const isPhone = shallowRef(query?.matches ?? false)
  if (query) {
    useEventListener(query, 'change', (event: MediaQueryListEvent) => {
      isPhone.value = event.matches
    })
  }
  return readonly(isPhone)
}
