import { type QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import BackLink from '@/components/rocket-detail/BackLink.vue'
import { formatRelativeDate, rocketEyebrow, toAlpha2Codes } from '@/components/rocket-detail/detail-format'
import { rocketKeys } from '@/features/rockets/keys'
import { createLocalRocket, type Rocket, toRocket } from '@/features/rockets/model'
import { launcherSchema } from '@/api/rockets.schema'
import vuetify from '@/plugins/vuetify'
import { API, launchersFixture } from '../msw/handlers'
import { server } from '../msw/server'
import { createTestQueryClient } from '../utils/withSetup'

const Root = defineComponent({ render: () => h(RouterView) })

const waitFor = async (check: () => boolean, tries = 80) => {
  for (let i = 0; i < tries && !check(); i++) {
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  if (!check()) throw new Error('waitFor timed out')
}

async function mountDetail (path: string, client: QueryClient = createTestQueryClient()) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(Root, {
    attachTo: document.body,
    global: {
      plugins: [vuetify, router, [VueQueryPlugin, { queryClient: client }]],
    },
  })
  await flushPromises()
  return { wrapper, router, client }
}

function fixtureRocket (id: number): Rocket {
  const raw = launchersFixture.results.find(item => item.id === id)
  return toRocket(launcherSchema.parse(raw))
}

/** Count detail endpoint hits while delegating to the default handler. */
function countDetailRequests () {
  const counter = { calls: 0 }
  server.events.on('request:start', ({ request }) => {
    if (/\/config\/launcher\/[^/]+\/$/.test(new URL(request.url).pathname)) counter.calls++
  })
  return counter
}

let mounted: { unmount: () => void } | null = null
afterEach(() => {
  mounted?.unmount()
  mounted = null
  server.events.removeAllListeners()
  document.body.innerHTML = ''
})

describe('rocket detail page', () => {
  it('renders all six README fields for Falcon 9 Block 5', async () => {
    const { wrapper } = await mountDetail('/rockets/164')
    mounted = wrapper
    await waitFor(() => wrapper.find('h1').exists())

    const text = wrapper.text()
    // image
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toContain('falcon')
    expect(img.attributes('alt')).toBe('Falcon 9 Block 5')
    // name
    expect(wrapper.find('h1').text()).toBe('Falcon 9 Block 5')
    expect(wrapper.find('h1').attributes('tabindex')).toBe('-1')
    // description
    expect(text).toContain('Falcon 9 is a two-stage rocket')
    // cost per launch (compact + full)
    expect(text).toContain('$52M')
    expect(text).toContain('$52,000,000')
    // country (name + CSS badge)
    expect(text).toContain('United States')
    expect(wrapper.find('.country-badge').text()).toBe('US')
    // first flight (date + relative)
    expect(text).toContain('May 11, 2018')
    expect(text).toMatch(/years ago/)

    // extras: status, record, specs, external link
    expect(text).toContain('Falcon / Block 5')
    expect(text).toContain('Active')
    expect(text).toContain('Reusable')
    expect(text).toContain('99.8% success rate')
    expect(text).toContain('Liftoff thrust')
    expect(text).toContain('7,607')
    const wiki = wrapper.find('a[target="_blank"]')
    expect(wiki.attributes('rel')).toContain('noopener')
    expect(text).not.toMatch(/\bnull\b|NaN|undefined/)

    expect(document.title).toBe('Falcon 9 Block 5 | Allo Rockets')
  })

  it('renders designed fallbacks for Starship V3 (no image, no cost)', async () => {
    const { wrapper } = await mountDetail('/rockets/522')
    mounted = wrapper
    await waitFor(() => wrapper.find('h1').exists())

    const text = wrapper.text()
    expect(wrapper.find('h1').text()).toBe('Starship V3')
    expect(wrapper.find('img[src]').exists()).toBe(false)
    expect(text).toContain('Not disclosed')
    expect(text).toContain('No public figure')
    expect(text).toContain('United States')
    expect(text).not.toMatch(/\bnull\b|NaN|undefined/)
  })

  it('keeps missing specs visible as "Not available"', async () => {
    const { wrapper } = await mountDetail('/rockets/207')
    mounted = wrapper
    await waitFor(() => wrapper.find('h1').exists())
    const missing = wrapper.findAll('.rocket-specs__missing')
    expect(missing.length).toBe(2)
    expect(missing.every(node => node.text() === 'Not available')).toBe(true)
  })

  it('shows an error with retry, then recovers', async () => {
    server.use(
      http.get(`${API}/config/launcher/:id/`, () => HttpResponse.json({}, { status: 500 }), { once: true }),
    )
    const { wrapper } = await mountDetail('/rockets/164')
    mounted = wrapper
    await waitFor(() => wrapper.text().includes('Try again'))
    expect(wrapper.text()).toContain('Could not load this rocket')
    expect(wrapper.text()).toMatch(/having trouble/)

    const button = wrapper.findAll('button').find(node => node.text().includes('Try again'))!
    await button.trigger('click')
    await waitFor(() => wrapper.find('h1:not(.visually-hidden)').exists())
    expect(wrapper.find('h1:not(.visually-hidden)').text()).toBe('Falcon 9 Block 5')
  })

  it('shows not found for an unknown id with a link back to the list', async () => {
    const { wrapper } = await mountDetail('/rockets/999999')
    mounted = wrapper
    await waitFor(() => wrapper.text().includes('not on the manifest'))
    expect(wrapper.text()).toContain('999999')
    expect(wrapper.find('a[href="/"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Try again')
  })

  it('treats a malformed id as not found without a request', async () => {
    const counter = countDetailRequests()
    const { wrapper } = await mountDetail('/rockets/not-a-rocket')
    mounted = wrapper
    await waitFor(() => wrapper.text().includes('not on the manifest'))
    expect(counter.calls).toBe(0)
  })

  it('resolves a local rocket from the local cache without network', async () => {
    const counter = countDetailRequests()
    const local = createLocalRocket({
      name: 'Backyard Hopper',
      description: 'Weekend project.',
      costUsd: 1200,
      countryCode: 'IDN',
    })
    const client = createTestQueryClient()
    client.setQueryData(rocketKeys.local(), [local])
    const { wrapper } = await mountDetail(`/rockets/${local.id}`, client)
    mounted = wrapper
    await waitFor(() => wrapper.find('h1').exists())

    const text = wrapper.text()
    expect(wrapper.find('h1').text()).toBe('Backyard Hopper')
    expect(text).toContain('Added by you')
    expect(text).toContain('Weekend project.')
    expect(text).toContain('$1.2K')
    expect(text).toContain('IDN')
    expect(text).toContain('Not flown yet')
    expect(text).toContain('Status unknown')
    expect(text).not.toMatch(/\bnull\b|NaN|undefined/)
    expect(counter.calls).toBe(0)
  })

  it('renders the list cache instantly and marks the background refresh', async () => {
    let release!: () => void
    const gate = new Promise<void>(resolve => {
      release = resolve
    })
    server.use(http.get(`${API}/config/launcher/:id/`, async () => {
      await gate
      return HttpResponse.json(launchersFixture.results.find(item => item.id === 164))
    }, { once: true }))

    const client = createTestQueryClient()
    client.setQueryData(rocketKeys.list(), [{ ...fixtureRocket(164), description: 'From the list cache' }])
    const { wrapper } = await mountDetail('/rockets/164', client)
    mounted = wrapper

    expect(wrapper.find('h1').text()).toBe('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('From the list cache')
    expect(wrapper.text()).toContain('Refreshing')
    expect(document.activeElement).toBe(wrapper.find('h1').element)

    release()
    await waitFor(() => !wrapper.text().includes('Refreshing'))
    expect(wrapper.text()).toContain('Falcon 9 is a two-stage rocket')
  })

  it('shows the skeleton while loading without placeholder data', async () => {
    let release!: () => void
    const gate = new Promise<void>(resolve => {
      release = resolve
    })
    server.use(http.get(`${API}/config/launcher/:id/`, async () => {
      await gate
      return HttpResponse.json(launchersFixture.results.find(item => item.id === 164))
    }, { once: true }))
    const { wrapper } = await mountDetail('/rockets/164')
    mounted = wrapper
    expect(wrapper.find('.detail-skeleton').exists()).toBe(true)
    expect(wrapper.text()).toContain('Loading rocket details')
    release()
    await waitFor(() => wrapper.find('h1').exists())
    expect(wrapper.find('.detail-skeleton').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('h1').element)
  })

  it('scrolls to top and swaps content when the id param changes', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { wrapper, router } = await mountDetail('/rockets/164')
    mounted = wrapper
    const heading = () => wrapper.find('h1').exists() ? wrapper.find('h1').text() : ''
    await waitFor(() => heading() === 'Falcon 9 Block 5')
    await router.push('/rockets/161')
    await waitFor(() => heading() === 'Falcon Heavy')
    expect(scrollTo).toHaveBeenCalled()
    expect(document.title).toBe('Falcon Heavy | Allo Rockets')
  })
})

describe('BackLink', () => {
  async function mountBackLink () {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { render: () => null } },
        { path: '/rockets/:id', component: BackLink },
      ],
    })
    await router.push('/rockets/164')
    await router.isReady()
    const wrapper = mount(Root, { global: { plugins: [vuetify, router] } })
    return { wrapper, router }
  }

  afterEach(() => {
    window.history.replaceState(null, '')
  })

  it('pushes the list when there is no list entry behind it', async () => {
    window.history.replaceState(null, '')
    const { wrapper, router } = await mountBackLink()
    mounted = wrapper
    const push = vi.spyOn(router, 'push')
    const back = vi.spyOn(router, 'back')
    expect(wrapper.find('a').attributes('href')).toBe('/')
    expect(wrapper.text()).toContain('All rockets')
    await wrapper.find('a').trigger('click')
    expect(push).toHaveBeenCalledWith('/')
    expect(back).not.toHaveBeenCalled()
  })

  it('goes back in history when the list (with filters) is the previous entry', async () => {
    window.history.replaceState({ back: '/?q=falcon&status=active' }, '')
    const { wrapper, router } = await mountBackLink()
    mounted = wrapper
    const back = vi.spyOn(router, 'back').mockImplementation(() => {})
    expect(wrapper.find('a').attributes('href')).toBe('/?q=falcon&status=active')
    await wrapper.find('a').trigger('click')
    expect(back).toHaveBeenCalled()
  })

  it('ignores a previous entry that is not the list', async () => {
    window.history.replaceState({ back: '/rockets/161' }, '')
    const { wrapper } = await mountBackLink()
    mounted = wrapper
    expect(wrapper.find('a').attributes('href')).toBe('/')
  })
})

describe('detail-format helpers', () => {
  const now = new Date(Date.UTC(2026, 10, 30))

  it('formats relative first flight dates', () => {
    expect(formatRelativeDate('2018-05-11', now)).toBe('8 years ago')
    expect(formatRelativeDate('2026-05-22', now)).toBe('6 months ago')
    expect(formatRelativeDate('2026-11-29', now)).toBe('yesterday')
    expect(formatRelativeDate('2027-03-15', now)).toBe('in 3 months')
    expect(formatRelativeDate(null, now)).toBeNull()
    expect(formatRelativeDate('soon', now)).toBeNull()
  })

  it('maps country codes to alpha-2 badges', () => {
    expect(toAlpha2Codes('USA')).toEqual(['US'])
    expect(toAlpha2Codes('USA,NZL')).toEqual(['US', 'NZ'])
    expect(toAlpha2Codes('id')).toEqual(['ID'])
    expect(toAlpha2Codes('XYZ')).toEqual([])
    expect(toAlpha2Codes(null)).toEqual([])
  })

  it('builds the eyebrow and drops placeholder variants', () => {
    expect(rocketEyebrow({ family: 'Falcon', variant: 'Block 5' })).toBe('Falcon / Block 5')
    expect(rocketEyebrow({ family: 'Starship', variant: 'N/A' })).toBe('Starship')
    expect(rocketEyebrow({ family: null, variant: null })).toBeNull()
  })
})
