import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketCard from '@/components/rocket/RocketCard.vue'
import type { Rocket } from '@/types/rocket'

const vuetify = createVuetify({ components, directives })

const base: Rocket = {
  id: '164',
  name: 'Falcon 9 Block 5',
  description: 'A reusable rocket.',
  imageUrl: null,
  launchCost: 52_000_000,
  countryCode: 'USA',
  firstFlight: '2018-05-11',
  active: true,
  rocketType: 'Falcon',
  isLocal: false,
}

function subtitle (rocket: Partial<Rocket>) {
  const wrapper = mount(RocketCard, {
    props: { rocket: { ...base, ...rocket } },
    global: { plugins: [vuetify], stubs: { RouterLink: true } },
  })
  return wrapper.find('.v-card-subtitle')
}

describe('RocketCard', () => {
  it.each([
    ['Active', { active: true, firstFlight: '2018-05-11' }],
    ['Inactive', { active: true, firstFlight: null }],
    ['Inactive', { active: null }],
    ['Retired', { active: false }],
    ['Local', { isLocal: true }],
  ] as [string, Partial<Rocket>][])('shows the %s status', (label, rocket) => {
    expect(subtitle(rocket).find('.v-chip').text()).toBe(label)
  })

  it('shows the country flag and the cost next to the status', () => {
    const meta = subtitle({})
    expect(meta.find('img.country-flag').attributes('title')).toBe('United States (USA)')
    expect(meta.text()).toContain('$52M')
  })

  it('handles a missing country and cost', () => {
    const meta = subtitle({ countryCode: null, launchCost: null })
    expect(meta.find('img.country-flag').exists()).toBe(false)
    expect(meta.text()).toContain('Cost N/A')
    expect(meta.text()).not.toMatch(/null|NaN/)
  })
})
