import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import App from '@/App.vue'
import { useRocketsStore } from '@/stores/rockets'
import { falcon9, falconHeavy, jsonResponse, listResponse, prototype } from './fixtures'
import { mountWithApp } from './helpers'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  document.body.innerHTML = ''
})

const cardNames = (wrapper: Awaited<ReturnType<typeof mountWithApp>>['wrapper']) =>
  wrapper.findAll('[data-testid="rocket-card"] .v-card-title').map(t => t.text())

describe('rocket list screen', () => {
  it('shows each rocket with image (or placeholder), name and description', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9, falconHeavy, prototype])))
    const { wrapper } = await mountWithApp(App)

    expect(cardNames(wrapper)).toEqual(['Falcon 9 Block 5', 'Falcon Heavy', 'Super Heavy Prototype'])
    expect(wrapper.text()).toContain('Falcon 9 is a two-stage rocket')
    expect(wrapper.find('[data-testid="result-count"]').text()).toBe('Showing 3 of 3 rockets')
    // The prototype has no image_url.
    expect(wrapper.findAll('[data-testid="image-placeholder"]')).toHaveLength(1)
  })

  it('filters from the URL query', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9, falconHeavy, prototype])))
    const { wrapper } = await mountWithApp(App, { path: '/?q=heavy&cost=1' })

    expect(cardNames(wrapper)).toEqual(['Falcon Heavy'])
  })

  it('updates the URL as the user types a search', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9, falconHeavy, prototype])))
    const { wrapper, router } = await mountWithApp(App)

    await wrapper.find('[data-testid="filter-query"] input').setValue('prototype')

    // Route changes finish asynchronously, so wait for the navigation to land.
    await vi.waitFor(() => expect(router.currentRoute.value.query).toEqual({ q: 'prototype' }))
    await flushPromises()
    expect(cardNames(wrapper)).toEqual(['Super Heavy Prototype'])
  })

  it('shows an empty state when nothing matches', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9])))
    const { wrapper } = await mountWithApp(App, { path: '/?q=zzz' })

    expect(wrapper.find('[data-testid="empty-results"]').exists()).toBe(true)
  })

  it('shows an error with Retry, and loads the list when Retry is pressed', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(listResponse([falcon9])))
    const { wrapper } = await mountWithApp(App)

    expect(wrapper.find('[data-testid="async-error"]').text()).toContain('error 500')

    await wrapper.find('[data-testid="async-retry"]').trigger('click')
    await flushPromises()

    expect(cardNames(wrapper)).toEqual(['Falcon 9 Block 5'])
  })

  it('adds a rocket that appears at the top of the list', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9])))
    const { wrapper } = await mountWithApp(App)

    useRocketsStore().addRocket({ name: 'Starhopper', description: 'Test vehicle' })
    await flushPromises()

    expect(cardNames(wrapper)).toEqual(['Starhopper', 'Falcon 9 Block 5'])
    expect(wrapper.text()).toContain('Added by you')
  })
})

describe('rocket detail screen', () => {
  it('shows all detail fields', async () => {
    fetchMock.mockResolvedValue(jsonResponse(falcon9))
    const { wrapper } = await mountWithApp(App, { path: '/rockets/164' })

    expect(wrapper.find('h1').text()).toBe('Falcon 9 Block 5')
    expect(wrapper.find('[data-testid="detail-description"]').text()).toContain('two-stage rocket')
    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('$52,000,000')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('United States (USA)')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('11 May 2018')
  })

  it('still renders when cost, first flight and image are missing', async () => {
    fetchMock.mockResolvedValue(jsonResponse(prototype))
    const { wrapper } = await mountWithApp(App, { path: '/rockets/463' })

    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('Not available')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('Not flown yet / unknown')
    expect(wrapper.find('[data-testid="image-placeholder"]').exists()).toBe(true)
  })

  it('shows not found without a Retry button for an unknown rocket', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Not found.' }, 404))
    const { wrapper } = await mountWithApp(App, { path: '/rockets/999999' })

    expect(wrapper.text()).toContain('Rocket not found')
    expect(wrapper.find('[data-testid="async-retry"]').exists()).toBe(false)
  })

  it('retries after a failure', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(falconHeavy))
    const { wrapper } = await mountWithApp(App, { path: '/rockets/161' })

    expect(wrapper.text()).toContain('Could not load this rocket')
    await wrapper.find('[data-testid="async-retry"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('h1').text()).toBe('Falcon Heavy')
  })

  it('opens from a card click without another API request', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9, falconHeavy])))
    const { wrapper, router } = await mountWithApp(App)

    await wrapper.findAll('[data-testid="rocket-card"]')[1].trigger('click')

    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/rockets/161'))
    await vi.waitFor(() => expect(wrapper.find('h1').text()).toBe('Falcon Heavy'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
