import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import StateFeedback from '../StateFeedback.vue'

function mountFeedback (props: InstanceType<typeof StateFeedback>['$props']) {
  const vuetify = createVuetify({ components, directives })
  return mount(StateFeedback, {
    props,
    global: {
      plugins: [vuetify],
    },
  })
}

describe('StateFeedback', () => {
  it('renders loading skeletons in loading mode', () => {
    const wrapper = mountFeedback({ mode: 'loading', variant: 'grid' })
    expect(wrapper.find('[data-testid="state-loading"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(false)
  })

  it('renders error message and emits retry when Retry button is clicked', async () => {
    const wrapper = mountFeedback({
      mode: 'error',
      title: 'Could not reach API',
      message: 'API rate limit reached.',
    })

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Could not reach API')
    expect(wrapper.text()).toContain('API rate limit reached.')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('renders empty state with optional action button', async () => {
    const wrapper = mountFeedback({
      mode: 'empty',
      title: 'No matching rockets',
      actionLabel: 'Reset filters',
    })

    expect(wrapper.find('[data-testid="state-empty"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('No matching rockets')

    await wrapper.find('[data-testid="empty-action-button"]').trigger('click')
    expect(wrapper.emitted('action')).toHaveLength(1)
  })
})
