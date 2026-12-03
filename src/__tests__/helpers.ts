import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { createVuetify } from 'vuetify'
import type { Component } from 'vue'

// jsdom lacks these browser APIs, which Vuetify uses.
globalThis.ResizeObserver ??= class {
  observe () {}
  unobserve () {}
  disconnect () {}
} as unknown as typeof ResizeObserver
globalThis.IntersectionObserver ??= class {
  observe () {}
  unobserve () {}
  disconnect () {}
  takeRecords () { return [] }
} as unknown as typeof IntersectionObserver

/** Mounts a component with the app's real plugins (Pinia, router with the real routes, Vuetify). */
export async function mountWithApp (component: Component, { path = '/', props = {} }: { path?: string, props?: Record<string, unknown> } = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()

  const wrapper = mount(component, {
    props,
    global: { plugins: [pinia, router, createVuetify()] },
    attachTo: document.body,
  })
  await flushPromises()
  return { wrapper, router, pinia }
}
