import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import type { Rocket } from '@/types/rocket'
import RocketDetailView from '../RocketDetailView.vue'
import RocketImage from '../RocketImage.vue'

function mountDetail (rocket: Rocket) {
  const vuetify = createVuetify({ components, directives })
  return mount(RocketDetailView, {
    props: { rocket },
    global: {
      plugins: [vuetify],
      components: { RocketImage },
    },
  })
}

describe('RocketDetailView', () => {
  it('displays formatted required fields when all API data is present', () => {
    const rocket: Rocket = {
      id: 164,
      full_name: 'Falcon 9 Block 5',
      description: 'Two-stage partially reusable launch vehicle.',
      image_url: 'https://example.com/f9.jpg',
      launch_cost: '52000000',
      maiden_flight: '2018-05-11',
      manufacturer: { name: 'SpaceX', country_code: 'USA' },
      family: 'Falcon',
      variant: 'Block 5',
      active: true,
      reusable: true,
    }

    const wrapper = mountDetail(rocket)

    expect(wrapper.find('[data-testid="detail-name"]').text()).toBe('Falcon 9 Block 5')
    expect(wrapper.find('[data-testid="detail-description"]').text()).toBe(
      'Two-stage partially reusable launch vehicle.',
    )
    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('$52,000,000')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('USA')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('May 11, 2018')
    expect(wrapper.find('[data-testid="rocket-image-fallback"]').exists()).toBe(false)
  })

  it('displays clean fallbacks when image, cost, country, description, and first flight are missing', () => {
    const rocket: Rocket = {
      id: 522,
      full_name: 'Starship V3',
      description: null,
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      manufacturer: null,
    }

    const wrapper = mountDetail(rocket)

    expect(wrapper.find('[data-testid="detail-name"]').text()).toBe('Starship V3')
    expect(wrapper.find('[data-testid="detail-description"]').text()).toBe(
      'No description available for this rocket.',
    )
    expect(wrapper.find('[data-testid="detail-cost"]').text()).toBe('Not disclosed')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('Unknown')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('TBD / Unknown')
    expect(wrapper.find('[data-testid="rocket-image-fallback"]').exists()).toBe(true)
  })
})
