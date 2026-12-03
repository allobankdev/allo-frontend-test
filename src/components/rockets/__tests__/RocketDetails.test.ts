import { describe, expect, it } from 'vitest'
import RocketDetails from '../RocketDetails.vue'
import { makeRocket, mountWithPlugins } from '@/test/helpers'

describe('RocketDetails', () => {
  it('shows cost per launch, country and first flight', () => {
    const wrapper = mountWithPlugins(RocketDetails, { props: { rocket: makeRocket() } })

    expect(wrapper.find('h1').text()).toBe('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('$52,000,000')
    expect(wrapper.text()).toContain('USA')
    expect(wrapper.text()).toContain('May 11, 2018')
  })

  it('shows "Not available" for each missing value', () => {
    const rocket = makeRocket({
      imageUrl: null,
      description: null,
      costPerLaunch: null,
      countryCode: null,
      firstFlight: null,
    })

    const wrapper = mountWithPlugins(RocketDetails, { props: { rocket } })

    expect(wrapper.text().match(/Not available/g)).toHaveLength(3)
    expect(wrapper.text()).toContain('No image available')
    expect(wrapper.text()).toContain('No description available.')
  })
})
