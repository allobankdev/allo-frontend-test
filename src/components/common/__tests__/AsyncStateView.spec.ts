import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import AsyncStateView from '@/components/common/AsyncStateView.vue'

const vuetify = createVuetify()

function mountView (props: Record<string, unknown>, slots: Record<string, string> = {}) {
  return mount(AsyncStateView, {
    props,
    slots,
    global: { plugins: [vuetify] },
  })
}

describe('AsyncStateView', () => {
  it('renders success content when data is available', () => {
    const wrapper = mountView({ status: 'success', empty: false }, { default: '<p>Rocket grid</p>' })

    expect(wrapper.text()).toContain('Rocket grid')
  })

  it('renders the empty state when success has no items', () => {
    const wrapper = mountView({ status: 'success', empty: true }, { default: '<p>Rocket grid</p>' })

    expect(wrapper.text()).toContain('No results')
    expect(wrapper.text()).not.toContain('Rocket grid')
  })

  it('renders the loading slot for idle and loading', () => {
    expect(mountView({ status: 'idle' }).find('.v-skeleton-loader').exists()).toBe(true)
    expect(mountView({ status: 'loading' }).find('.v-skeleton-loader').exists()).toBe(true)
  })

  it('shows the error message and emits retry', async () => {
    const wrapper = mountView({ status: 'error', error: 'API rate limit exceeded (429).' })

    expect(wrapper.text()).toContain('API rate limit exceeded (429).')

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})
