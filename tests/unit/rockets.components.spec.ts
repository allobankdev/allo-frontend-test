import { mount } from '@vue/test-utils'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import RocketCard from '@/components/rockets/RocketCard.vue'
import RocketImage from '@/components/rockets/RocketImage.vue'
import AsyncBoundary from '@/components/states/AsyncBoundary.vue'
import EmptyState from '@/components/states/EmptyState.vue'
import ErrorState from '@/components/states/ErrorState.vue'
import { HttpError } from '@/api/http'
import { createLocalRocket, type Rocket } from '@/features/rockets/model'
import { FALLBACK_COPY } from '@/lib/format'
import vuetify from '@/plugins/vuetify'
import { morphRocketId } from '@/router/view-transitions'
import { createMemoryRouter } from '../utils/memoryRouter'
import { createTestQueryClient } from '../utils/withSetup'

const bareRocket: Rocket = {
  ...createLocalRocket({ name: 'Bare Bones', description: '' }),
  id: '999',
  source: 'api',
  family: null,
  variant: null,
  active: null,
  createdAt: undefined,
}

async function mountCard (rocket: Rocket) {
  const router = createMemoryRouter()
  await router.push('/')
  await router.isReady()
  return mount(RocketCard, {
    props: { rocket },
    global: { plugins: [vuetify, router, [VueQueryPlugin, { queryClient: createTestQueryClient() }]] },
  })
}

afterEach(() => {
  vi.useRealTimers()
})

describe('RocketCard', () => {
  it('renders gracefully when every optional field is missing', async () => {
    const wrapper = await mountCard(bareRocket)
    expect(wrapper.find('h3').text()).toBe('Bare Bones')
    expect(wrapper.text()).toContain(FALLBACK_COPY.description)
    expect(wrapper.text()).toContain(FALLBACK_COPY.firstFlight)
    expect(wrapper.text()).toContain(FALLBACK_COPY.cost)
    expect(wrapper.text()).toContain('Unknown')
    expect(wrapper.text()).toContain('Unclassified')
    expect(wrapper.text()).toContain('No image available')
    expect(wrapper.text()).not.toMatch(/null|undefined|NaN/)
    expect(wrapper.find('a').attributes('href')).toBe('/rockets/999')
  })

  it('renders full data with family, variant, year, compact cost and status', async () => {
    const wrapper = await mountCard({
      ...bareRocket,
      name: 'Falcon 9 Block 5',
      description: 'Workhorse',
      family: 'Falcon',
      variant: 'Block 5',
      firstFlight: '2018-05-11',
      costUsd: 52_000_000,
      active: true,
      imageUrl: 'https://example.com/f9.jpg',
    })
    expect(wrapper.text()).toContain('Falcon / Block 5')
    expect(wrapper.text()).toContain('2018')
    expect(wrapper.text()).toContain('$52M')
    expect(wrapper.text()).toContain('Active')
    expect(wrapper.find('img').attributes()).toMatchObject({ alt: 'Falcon 9 Block 5', loading: 'lazy' })
    // Shared element names only while this rocket is the route transition target.
    expect(wrapper.find('h3').attributes('style')).toBeUndefined()
    morphRocketId.value = '999'
    await nextTick()
    expect(wrapper.find('h3').attributes('style')).toContain('view-transition-name: rocket-name-999')
    expect(wrapper.find('.rocket-image').attributes('style')).toContain('view-transition-name: rocket-image-999')
    morphRocketId.value = null
    await nextTick()
    expect(wrapper.find('h3').attributes('style')).toBeUndefined()
  })

  it('hides an "N/A" variant', async () => {
    const wrapper = await mountCard({ ...bareRocket, family: 'Starship', variant: 'N/A' })
    expect(wrapper.find('.rocket-card__eyebrow').text()).toBe('Starship')
  })

  it('shows a Saving chip and is not a link while pending', async () => {
    const pending = createLocalRocket({ name: 'Draft', description: 'x' }, { id: 'temp-1', pending: true })
    const wrapper = await mountCard(pending)
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.text()).toContain('Saving')
    expect(wrapper.find('[aria-disabled="true"]').exists()).toBe(true)
    expect(wrapper.classes()).toContain('rocket-card--pending')
  })

  it('marks rockets created on this device', async () => {
    const wrapper = await mountCard(createLocalRocket({ name: 'Mine', description: 'x' }))
    expect(wrapper.text()).toContain('Added by you')
    expect(wrapper.text()).toContain('Custom vehicle')
    expect(wrapper.find('a').attributes('href')).toMatch(/^\/rockets\/local-/)
  })
})

describe('RocketImage', () => {
  const mountImage = (props: { src: string | null } & Record<string, unknown>) =>
    mount(RocketImage, { props: { alt: 'Rocket', ...props }, global: { plugins: [vuetify] } })

  it('shows the illustrated fallback when src is null', () => {
    const wrapper = mountImage({ src: null })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('No image available')
    expect(wrapper.attributes('data-state')).toBe('error')
  })

  it('shimmers while loading, then reveals on load', async () => {
    const wrapper = mountImage({ src: 'https://example.com/a.jpg', viewTransitionName: 'rocket-image-1' })
    expect(wrapper.find('.app-shimmer').exists()).toBe(true)
    expect(wrapper.attributes('style')).toContain('view-transition-name: rocket-image-1')
    await wrapper.find('img').trigger('load')
    expect(wrapper.attributes('data-state')).toBe('loaded')
    expect(wrapper.find('.app-shimmer').exists()).toBe(false)
  })

  it('falls back on error', async () => {
    const wrapper = mountImage({ src: 'https://example.com/broken.jpg' })
    await wrapper.find('img').trigger('error')
    expect(wrapper.text()).toContain('No image available')
  })

  it('falls back on timeout', async () => {
    vi.useFakeTimers()
    const wrapper = mountImage({ src: 'https://example.com/slow.jpg', timeoutMs: 500 })
    expect(wrapper.attributes('data-state')).toBe('loading')
    await vi.advanceTimersByTimeAsync(600)
    expect(wrapper.attributes('data-state')).toBe('error')
  })

  it('loads eagerly with high priority when asked', () => {
    const img = mountImage({ src: 'https://example.com/a.jpg', eager: true }).find('img')
    expect(img.attributes('loading')).toBe('eager')
    expect(img.attributes('fetchpriority')).toBe('high')
    expect(img.attributes('decoding')).toBe('async')
  })
})

describe('AsyncBoundary', () => {
  const Host = (status: 'pending' | 'error' | 'success', extra: Record<string, unknown> = {}) =>
    mount(AsyncBoundary, {
      props: { status, ...extra },
      slots: { default: () => h('p', { class: 'content' }, 'Loaded content') },
      global: { plugins: [vuetify] },
    })

  it('renders the default loading state', () => {
    const wrapper = Host('pending')
    expect(wrapper.find('[role="status"]').text()).toContain('Loading')
    expect(wrapper.find('.content').exists()).toBe(false)
  })

  it('renders ErrorState with a friendly message and emits retry', async () => {
    const wrapper = Host('error', { error: new HttpError(500, 'x') })
    const alert = wrapper.find('[role="alert"]')
    expect(alert.text()).toContain('having trouble')
    await alert.find('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('shows a spinning, disabled retry button while retrying', () => {
    const wrapper = Host('error', { error: new Error('boom'), isRetrying: true })
    expect(wrapper.text()).toContain('Retrying')
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.error-state__retry--spinning').exists()).toBe(true)
  })

  it('renders empty and success states', () => {
    expect(Host('success', { isEmpty: true }).text()).toContain('Nothing to show yet')
    expect(Host('success').find('.content').text()).toBe('Loaded content')
  })

  it('passes message and retry to a custom error slot', async () => {
    const wrapper = mount(AsyncBoundary, {
      props: { status: 'error', error: new HttpError(429, 'x') },
      slots: {
        error: (props: { message: string, retry: () => void }) =>
          h('button', { class: 'custom', onClick: props.retry }, props.message),
      },
      global: { plugins: [vuetify] },
    })
    expect(wrapper.find('.custom').text()).toMatch(/rate limited/)
    await wrapper.find('.custom').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})

describe('EmptyState / ErrorState', () => {
  it('renders title, message and actions', () => {
    const wrapper = mount(EmptyState, {
      props: { title: 'Nothing here', message: 'Try again later' },
      slots: { actions: () => h('button', 'Act') },
      global: { plugins: [vuetify] },
    })
    expect(wrapper.find('h2').text()).toBe('Nothing here')
    expect(wrapper.text()).toContain('Try again later')
    expect(wrapper.find('button').text()).toBe('Act')
  })

  it('supports a compact error variant without illustration', () => {
    const wrapper = mount(ErrorState, {
      props: { message: 'Nope', compact: true, title: 'Failed' },
      global: { plugins: [vuetify] },
    })
    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.find('h2').text()).toBe('Failed')
    expect(wrapper.find('.error-state__art').exists()).toBe(false)
  })
})
