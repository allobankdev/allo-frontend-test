import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from '@/App.vue'
import vuetify from '@/plugins/vuetify'
import { THEME_STORAGE_KEY } from '@/composables/useThemePreference'
import { createTestQueryClient } from '../utils/withSetup'

async function mountApp (path = '/') {
  const router = createRouter({ history: createWebHistory(), routes })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [vuetify, router, [VueQueryPlugin, { queryClient: createTestQueryClient() }]],
    },
  })
  await flushPromises()
  return { wrapper, router }
}

describe('App shell', () => {
  it('renders header, skip link, main landmark and footer credit', async () => {
    const { wrapper } = await mountApp('/')
    expect(wrapper.find('a.skip-link').attributes('href')).toBe('#main-content')
    expect(wrapper.find('main#main-content').exists()).toBe(true)
    expect(wrapper.text()).toContain('Launch Library 2')
    expect(wrapper.text()).toContain('The Space Devs')
    wrapper.unmount()
  })

  it('renders the 404 page for unknown paths', async () => {
    const { wrapper } = await mountApp('/nope/here')
    expect(wrapper.find('h1').text()).toMatch(/drifted out of orbit/)
    expect(wrapper.text()).toContain('/nope/here')
    wrapper.unmount()
  })

  it('persists the theme choice', async () => {
    const { wrapper } = await mountApp('/')
    const radios = wrapper.find('[aria-label="Color theme"]').findAll('[role="radio"]')
    expect(radios).toHaveLength(3)
    await radios[1]!.trigger('click')
    await flushPromises()
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(radios[1]!.attributes('aria-checked')).toBe('true')
    wrapper.unmount()
  })
})
