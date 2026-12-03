import { describe, expect, it } from 'vitest'
import RocketCard from '../RocketCard.vue'
import { makeRocket, mountWithPlugins } from '@/test/helpers'

describe('RocketCard', () => {
  it('shows the name and description, and links to the detail screen', () => {
    const wrapper = mountWithPlugins(RocketCard, { props: { rocket: makeRocket() } })

    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('A reusable two-stage rocket.')
    expect(wrapper.find('a').attributes('href')).toBe('/rockets/164')
    expect(wrapper.text()).not.toContain('No image available')
  })

  it('still renders when the image, description and tags are missing', () => {
    const rocket = makeRocket({ imageUrl: null, description: null, family: null, active: null })

    const wrapper = mountWithPlugins(RocketCard, { props: { rocket } })

    expect(wrapper.text()).toContain('No image available')
    expect(wrapper.text()).toContain('No description available.')
    expect(wrapper.findAll('.v-chip')).toHaveLength(0)
  })

  it('marks a rocket the user added', () => {
    const rocket = makeRocket({ id: 'local-1', source: 'local' })

    const wrapper = mountWithPlugins(RocketCard, { props: { rocket } })

    expect(wrapper.text()).toContain('Added by you')
  })
})
