import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import AsyncContent from '@/components/AsyncContent.vue'
import './helpers'

function render (props: InstanceType<typeof AsyncContent>['$props']) {
  return mount(AsyncContent, {
    props,
    slots: { default: '<p data-testid="content">Loaded!</p>' },
    global: { plugins: [createVuetify()] },
  })
}

describe('AsyncContent', () => {
  it('shows a spinner while loading', () => {
    const wrapper = render({ status: 'loading', loadingText: 'Loading rockets…' })
    expect(wrapper.find('[data-testid="async-loading"]').text()).toContain('Loading rockets…')
    expect(wrapper.find('[data-testid="content"]').exists()).toBe(false)
  })

  it('shows the error with a Retry button that emits retry', async () => {
    const wrapper = render({ status: 'error', error: 'Server is down' })
    expect(wrapper.text()).toContain('Server is down')

    await wrapper.find('[data-testid="async-retry"]').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('can hide Retry when retrying would not help', () => {
    const wrapper = render({ status: 'error', error: 'Not found', retryable: false })
    expect(wrapper.find('[data-testid="async-retry"]').exists()).toBe(false)
  })

  it('renders the content on success', () => {
    const wrapper = render({ status: 'success' })
    expect(wrapper.find('[data-testid="content"]').text()).toBe('Loaded!')
  })
})
