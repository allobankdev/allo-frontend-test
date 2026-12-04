import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketDetail from '@/components/rocket/RocketDetail.vue'
import type { Rocket } from '@/types/rocket'

const vuetify = createVuetify({ components, directives })

function mountDetail (rocket: Rocket) {
  return mount(RocketDetail, {
    props: { rocket },
    global: { plugins: [vuetify] },
  })
}

describe('RocketDetail', () => {
  it('shows every field when data is complete', () => {
    const wrapper = mountDetail({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'A reusable rocket.',
      imageUrl: 'https://example.com/f9.jpg',
      launchCost: 52_000_000,
      countryCode: 'USA',
      firstFlight: '2018-05-11',
      active: true,
      rocketType: 'Falcon',
      isLocal: false,
    })

    const text = wrapper.text()
    expect(text).toContain('Falcon 9 Block 5')
    expect(text).toContain('A reusable rocket.')
    expect(text).toContain('$52M')
    expect(text).toContain('United States (USA)')
    expect(text).toContain('11 May 2018')
    expect(text).toContain('Falcon')
    expect(wrapper.find('img.country-flag').exists()).toBe(true)
  })

  it('shows readable fallbacks when data is missing', () => {
    const wrapper = mountDetail({
      id: 'local-1',
      name: 'Only a name',
      description: null,
      imageUrl: null,
      launchCost: null,
      countryCode: null,
      firstFlight: null,
      active: null,
      rocketType: null,
      isLocal: true,
    })

    const text = wrapper.text()
    expect(text).toContain('No description available.')
    expect(text).toContain('No image available')
    expect(text).toContain('Not available')
    expect(text).toContain('Unknown')
    expect(text).not.toMatch(/null|NaN|Invalid Date|undefined/)
  })
})
