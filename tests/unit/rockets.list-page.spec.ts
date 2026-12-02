/* eslint-disable vue/one-component-per-file */
import { flushPromises, mount } from '@vue/test-utils'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { RouterView, type Router } from 'vue-router'
import { VApp } from 'vuetify/components'
import { useRocketFilters } from '@/features/rockets/useRocketFilters'
import vuetify from '@/plugins/vuetify'
import { API } from '../msw/handlers'
import { server } from '../msw/server'
import { createMemoryRouter } from '../utils/memoryRouter'
import { createTestQueryClient } from '../utils/withSetup'

const Shell = defineComponent({
  setup: () => () => h(VApp, null, { default: () => h(RouterView) }),
})

const waitFor = async (check: () => boolean, tries = 80) => {
  for (let i = 0; i < tries && !check(); i++) {
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve, 5))
  }
}

async function mountAt (path: string) {
  const router = createMemoryRouter()
  await router.push(path)
  await router.isReady()
  const wrapper = mount(Shell, {
    attachTo: document.body,
    global: {
      plugins: [vuetify, router, [VueQueryPlugin, { queryClient: createTestQueryClient() }]],
      stubs: { RocketCreateDialog: true },
    },
  })
  return { wrapper, router }
}

const cardNames = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.rocket-card h3').map(node => node.text())

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('rocket list page', () => {
  it('shows skeletons, then all rockets with live counts', async () => {
    const { wrapper } = await mountAt('/')
    expect(wrapper.findAll('.rocket-card-skeleton')).toHaveLength(8)
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    expect(wrapper.find('h1').text()).toBe('SpaceX launch vehicles')
    expect(wrapper.find('.hero__stats').text()).toMatch(/13\s*vehicles\s*·\s*5\s*active/)
    expect(wrapper.find('.rockets-page__count').text()).toBe('Showing all 13 rockets')
    expect(wrapper.text()).not.toMatch(/[–—]/)
    wrapper.unmount()
  })

  it('restores filters from a shared URL', async () => {
    const { wrapper } = await mountAt('/?family=starship&status=active&sort=-name')
    await waitFor(() => wrapper.findAll('.rocket-card').length > 0)
    expect(cardNames(wrapper)).toEqual(['Super Heavy Prototype', 'Starship V3', 'Starship'])
    expect(wrapper.find('.rockets-page__count').text()).toBe('Showing 3 of 13 rockets')
    const chips = wrapper.find('[aria-label="Active filters"]').text()
    expect(chips).toContain('Family: Starship')
    expect(chips).toContain('Active')
    wrapper.unmount()
  })

  it('writes chip toggles to the URL with push and removes them via active chips', async () => {
    const { wrapper, router } = await mountAt('/')
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    const push = vi.spyOn(router, 'push')

    const hasCost = wrapper.findAll('.filter-chip').find(chip => chip.text() === 'Has cost')!
    await hasCost.trigger('click')
    await waitFor(() => router.currentRoute.value.query.has === 'cost')
    expect(push).toHaveBeenCalled()
    await waitFor(() => wrapper.findAll('.rocket-card').length === 7)
    expect(wrapper.findAll('.rocket-card')).toHaveLength(7)

    const close = wrapper.find('[aria-label="Remove filter Has cost"]')
    expect(close.exists()).toBe(true)
    await close.trigger('click')
    await waitFor(() => router.currentRoute.value.query.has === undefined)
    expect(router.currentRoute.value.fullPath).toBe('/')
    wrapper.unmount()
  })

  it('debounces search typing into a replace navigation', async () => {
    const { wrapper, router } = await mountAt('/?foo=bar')
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    const replace = vi.spyOn(router, 'replace')
    const input = wrapper.find('input[type="text"]')
    await input.setValue('heav')
    await input.setValue('heavy ')
    expect(router.currentRoute.value.query.q).toBeUndefined()
    await waitFor(() => router.currentRoute.value.query.q === 'heavy')
    expect(replace).toHaveBeenCalledTimes(1)
    // foreign params survive, input keeps the trailing space the user typed
    expect(router.currentRoute.value.query.foo).toBe('bar')
    expect((input.element as HTMLInputElement).value).toBe('heavy ')
    // matches names and descriptions ("Super Heavy" booster in Starship copy)
    await waitFor(() => cardNames(wrapper).length < 13)
    expect(cardNames(wrapper)[0]).toBe('Falcon Heavy')
    expect(cardNames(wrapper)).toContain('Super Heavy Prototype')
    expect(cardNames(wrapper)).not.toContain('Falcon 1')
    wrapper.unmount()
  })

  it('shows an empty state with Clear filters', async () => {
    const { wrapper, router } = await mountAt('/?q=nothing-matches-this')
    await waitFor(() => wrapper.text().includes('No rockets match these filters'))
    const clear = wrapper.findAll('button').find(button => button.text() === 'Clear filters')!
    await clear.trigger('click')
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    expect(router.currentRoute.value.query).toEqual({})
    expect((wrapper.find('input[type="text"]').element as HTMLInputElement).value).toBe('')
    wrapper.unmount()
  })

  it('shows an error with retry that recovers', async () => {
    server.use(http.get(`${API}/config/launcher/`, () => HttpResponse.json({}, { status: 503 }), { once: true }))
    const { wrapper } = await mountAt('/')
    await waitFor(() => wrapper.find('[role="alert"]').exists())
    expect(wrapper.find('[role="alert"]').text()).toMatch(/having trouble/)
    await wrapper.find('[role="alert"] button').trigger('click')
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('focuses search on "/"', async () => {
    const { wrapper } = await mountAt('/')
    await waitFor(() => wrapper.findAll('.rocket-card').length === 13)
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }))
    await nextTick()
    expect(document.activeElement).toBe(wrapper.find('input[type="text"]').element)
    wrapper.unmount()
  })
})

describe('useRocketFilters', () => {
  async function setup (path = '/') {
    const router: Router = createMemoryRouter()
    await router.push(path)
    await router.isReady()
    let api!: ReturnType<typeof useRocketFilters>
    const wrapper = mount(defineComponent({
      setup () {
        api = useRocketFilters({ debounceMs: 20 })
        return () => null
      },
    }), { global: { plugins: [router] } })
    return { api, router, wrapper }
  }

  it('reads the URL and counts active filters', async () => {
    const { api } = await setup('/?q=fal&family=falcon,starship&status=bogus&sort=-cost')
    expect(api.filters.value.family).toEqual(['falcon', 'starship'])
    expect(api.filters.value.status).toBeNull()
    expect(api.search.value).toBe('fal')
    expect(api.activeCount.value).toBe(3)
  })

  it('toggles with push, omits defaults and keeps history', async () => {
    const { api, router } = await setup('/')
    await api.toggleFamily('falcon')
    await api.setStatus('retired')
    await api.setSort('name')
    expect(router.currentRoute.value.fullPath).toBe('/?family=falcon&status=retired')
    await api.toggleFamily('falcon')
    expect(router.currentRoute.value.query).toEqual({ status: 'retired' })
    await api.toggleHas('image')
    await api.setReusable('no')
    expect(router.currentRoute.value.query).toEqual({ status: 'retired', has: 'image', reusable: 'no' })
  })

  it('flushes pending search text when a chip is toggled', async () => {
    const { api, router } = await setup('/')
    api.setSearch('star')
    await api.toggleHas('cost')
    expect(router.currentRoute.value.query).toEqual({ q: 'star', has: 'cost' })
  })

  it('syncs the input back when the URL changes externally', async () => {
    const { api, router } = await setup('/?q=one')
    await router.push('/?q=two')
    await nextTick()
    expect(api.search.value).toBe('two')
  })

  it('reset clears filters but keeps sort and foreign params', async () => {
    const { api, router } = await setup('/?q=x&family=falcon&sort=cost&ref=share')
    await api.reset()
    expect(router.currentRoute.value.query).toEqual({ sort: 'cost', ref: 'share' })
    expect(api.search.value).toBe('')
    expect(api.hasActive.value).toBe(false)
  })

  it('drops prototype keys from foreign params instead of copying them', async () => {
    const { api, router } = await setup('/?__proto__=polluted&constructor=x&ref=share')
    await api.toggleFamily('falcon')
    expect(router.currentRoute.value.query).toEqual({ ref: 'share', family: 'falcon' })
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('clearSearch replaces immediately', async () => {
    const { api, router } = await setup('/?q=x')
    const replace = vi.spyOn(router, 'replace')
    await api.clearSearch()
    expect(replace).toHaveBeenCalledTimes(1)
    expect(router.currentRoute.value.query).toEqual({})
  })
})
