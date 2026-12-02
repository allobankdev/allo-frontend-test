import { describe, expect, it } from 'vitest'
import ErrorState from '../ErrorState.vue'
import { mountWithPlugins } from '@/test/helpers'

describe('ErrorState', () => {
  it('shows the message and emits retry when the button is clicked', async () => {
    const wrapper = mountWithPlugins(ErrorState, { props: { message: 'Network down.' } })

    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.text()).toContain('Network down.')

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})
