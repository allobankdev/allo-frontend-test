import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import StateView from '../StateView.vue'

function render (props: InstanceType<typeof StateView>['$props'], slots: Record<string, string> = {}) {
  return mount(StateView, {
    props,
    slots: { default: '<p data-test="content">Rockets</p>', ...slots },
    global: { plugins: [createVuetify()] },
  })
}

describe('StateView', () => {
  it('shows a loading indicator and no content while loading', () => {
    const wrapper = render({ status: 'loading', loadingLabel: 'Loading rockets...' })

    expect(wrapper.find('[role="status"]').text()).toContain('Loading rockets...')
    expect(wrapper.find('[data-test="content"]').exists()).toBe(false)
  })

  it('shows the error message with a Retry button that emits retry', async () => {
    const wrapper = render({ status: 'error', errorMessage: 'Could not reach the server.' })

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not reach the server.')
    expect(wrapper.find('[data-test="content"]').exists()).toBe(false)

    const retry = wrapper.findAll('button').find(button => button.text().includes('Retry'))
    expect(retry).toBeDefined()
    await retry!.trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('shows the content on success', () => {
    const wrapper = render({ status: 'success' })

    expect(wrapper.find('[data-test="content"]').exists()).toBe(true)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })

  it('shows the empty state with its actions instead of the content', () => {
    const wrapper = render(
      { status: 'empty', emptyTitle: 'No rockets match your filters', emptyMessage: 'Try again.' },
      { 'empty-actions': '<button data-test="clear">Clear filters</button>' },
    )

    expect(wrapper.text()).toContain('No rockets match your filters')
    expect(wrapper.find('[data-test="clear"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="content"]').exists()).toBe(false)
  })

  it('lets a page replace the loading view with its own skeleton', () => {
    const wrapper = render({ status: 'loading' }, { loading: '<div data-test="skeleton" />' })

    expect(wrapper.find('[data-test="skeleton"]').exists()).toBe(true)
  })
})
