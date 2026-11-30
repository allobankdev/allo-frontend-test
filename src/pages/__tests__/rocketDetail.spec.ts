import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketDetailView from '@/components/RocketDetailView.vue'
import RocketImage from '@/components/RocketImage.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import * as rocketApi from '@/services/rocketApi'
import { RocketApiError } from '@/services/rocketApi'
import { useRocketStore } from '@/stores/rocketStore'
import type { Rocket } from '@/types/rocket'
import RocketDetailPage from '../rockets/[id].vue'

const DETAIL_ROCKET: Rocket = {
  id: 522,
  full_name: 'Starship V3',
  description: 'Third development version of Starship.',
  image_url: null,
  launch_cost: null,
  maiden_flight: '2026-05-22',
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
}

describe('Rocket Detail Page (rockets/[id].vue)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function mountDetailPage (path: string, seedCustom = false) {
    const vuetify = createVuetify({ components, directives })
    const pinia = createPinia()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div>List</div>' } },
        { path: '/rockets/:id', component: RocketDetailPage },
      ],
    })

    let targetPath = path
    if (seedCustom) {
      const store = useRocketStore(pinia)
      const created = store.addRocket({
        full_name: 'Local Test Rocket',
        description: 'Stored only in Pinia state.',
        launch_cost: '12500000',
        country_code: 'IDN',
        maiden_flight: '2026-08-01',
      })
      targetPath = `/rockets/${created.id}`
    }

    await router.push(targetPath)
    await router.isReady()

    const wrapper = mount(RocketDetailPage, {
      global: {
        plugins: [pinia, vuetify, router],
        components: {
          RocketDetailView,
          RocketImage,
          StateFeedback,
        },
      },
    })

    return { wrapper, router }
  }

  it('shows loading, handles API failure with Retry, and displays fallback for missing fields', async () => {
    const spy = vi
      .spyOn(rocketApi, 'fetchRocketById')
      .mockRejectedValueOnce(new RocketApiError('Temporary API error'))
      .mockResolvedValueOnce(DETAIL_ROCKET)

    const { wrapper, router } = await mountDetailPage('/rockets/522')
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Temporary API error')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    await flushPromises()

    expect(spy).toHaveBeenCalledTimes(2)
    expect(wrapper.find('[data-testid="detail-name"]').text()).toBe('Starship V3')
    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('Not disclosed')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('USA')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('May 22, 2026')
    expect(wrapper.find('[data-testid="rocket-image-fallback"]').exists()).toBe(true)

    await wrapper.find('[data-testid="back-to-list-button"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  it('renders custom rocket directly from Pinia store without fetching API', async () => {
    const spy = vi.spyOn(rocketApi, 'fetchRocketById')

    const { wrapper } = await mountDetailPage('/rockets/placeholder', true)
    await flushPromises()

    expect(spy).not.toHaveBeenCalled()
    expect(wrapper.find('[data-testid="detail-name"]').text()).toBe('Local Test Rocket')
    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('$12,500,000')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('IDN')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('Aug 1, 2026')
  })
})
