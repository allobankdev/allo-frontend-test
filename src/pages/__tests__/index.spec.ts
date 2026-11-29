import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import AddRocketDialog from '@/components/AddRocketDialog.vue'
import RocketCard from '@/components/RocketCard.vue'
import RocketFilterBar from '@/components/RocketFilterBar.vue'
import RocketImage from '@/components/RocketImage.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import * as rocketApi from '@/services/rocketApi'
import { RocketApiError } from '@/services/rocketApi'
import type { Rocket } from '@/types/rocket'
import IndexPage from '../index.vue'

const SAMPLE_ROCKETS: Rocket[] = [
  {
    id: 164,
    full_name: 'Falcon 9 Block 5',
    description: 'Reusable medium-lift two-stage rocket.',
    image_url: 'https://example.com/f9.jpg',
    launch_cost: '52000000',
    maiden_flight: '2018-05-11',
    manufacturer: { name: 'SpaceX', country_code: 'USA' },
    family: 'Falcon',
    active: true,
    reusable: true,
  },
  {
    id: 522,
    full_name: 'Starship V3',
    description: 'Super heavy-lift reusable launch vehicle.',
    image_url: null,
    launch_cost: null,
    maiden_flight: '2026-05-22',
    manufacturer: { name: 'SpaceX', country_code: 'USA' },
    family: 'Starship',
    active: true,
    reusable: true,
  },
]

describe('Rocket List Page (index.vue)', () => {
  let activeWrapper: ReturnType<typeof mount> | null = null

  afterEach(() => {
    activeWrapper?.unmount()
    activeWrapper = null
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  async function mountListPage () {
    const vuetify = createVuetify({ components, directives })
    const pinia = createPinia()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: IndexPage },
        { path: '/rockets/:id', component: { template: '<div>Detail</div>' } },
      ],
    })
    await router.push('/')
    await router.isReady()

    activeWrapper = mount(IndexPage, {
      attachTo: document.body,
      global: {
        plugins: [pinia, vuetify, router],
        components: {
          AddRocketDialog,
          RocketCard,
          RocketFilterBar,
          RocketImage,
          StateFeedback,
        },
      },
    })

    return { wrapper: activeWrapper, router }
  }

  it('shows loading state while fetching, then renders rockets on success', async () => {
    let resolveFetch!: (value: Rocket[]) => void
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockImplementation(
      () =>
        new Promise(resolve => {
          resolveFetch = resolve
        }),
    )

    const { wrapper } = await mountListPage()
    expect(wrapper.find('[data-testid="state-loading"]').exists()).toBe(true)

    resolveFetch(SAMPLE_ROCKETS)
    await flushPromises()

    expect(wrapper.find('[data-testid="state-loading"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('Starship V3')
  })

  it('shows error state with Retry button and recovers when retried', async () => {
    const spy = vi
      .spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockRejectedValueOnce(new RocketApiError('API unavailable'))
      .mockResolvedValueOnce(SAMPLE_ROCKETS)

    const { wrapper } = await mountListPage()
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('API unavailable')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    await flushPromises()

    expect(spy).toHaveBeenCalledTimes(2)
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)
  })

  it('filters rockets and supports resetting filters from empty state', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(SAMPLE_ROCKETS)

    const { wrapper } = await mountListPage()
    await flushPromises()

    const searchInput = wrapper.find('[data-testid="filter-search"] input')
    await searchInput.setValue('Starship')
    await flushPromises()

    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('Starship V3')

    await searchInput.setValue('Nonexistent')
    await flushPromises()
    expect(wrapper.find('[data-testid="state-empty"]').exists()).toBe(true)

    await wrapper.find('[data-testid="empty-action-button"]').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)
  })

  it('adds a new rocket client-side and navigates to detail when clicked', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(SAMPLE_ROCKETS)

    const { wrapper, router } = await mountListPage()
    await flushPromises()

    await wrapper.find('[data-testid="add-rocket-button"]').trigger('click')
    await flushPromises()

    const body = new DOMWrapper(document.body)
    await body.find('[data-testid="input-name"] input').setValue('Allo Custom Rocket')
    await body.find('[data-testid="input-description"] textarea').setValue('Custom rocket created in UI.')
    await body.find('[data-testid="add-rocket-form"]').trigger('submit.prevent')
    await flushPromises()

    const cards = wrapper.findAll('[data-testid="rocket-card"]')
    expect(cards).toHaveLength(3)
    expect(cards[0].text()).toContain('Allo Custom Rocket')

    const pushSpy = vi.spyOn(router, 'push')
    await cards[0].trigger('click')
    const navResult = await pushSpy.mock.results[0]?.value
    await flushPromises()
    expect(navResult).toBeUndefined()
    expect(pushSpy).toHaveBeenCalledWith(expect.stringMatching(/^\/rockets\/custom-/))
    expect(router.currentRoute.value.fullPath).toMatch(/^\/rockets\/custom-/)
  })
})
