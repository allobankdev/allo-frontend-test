import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import type { Rocket } from '@/types/rocket'
import RocketCard from '../RocketCard.vue'
import RocketImage from '../RocketImage.vue'

function mountCard (rocket: Rocket) {
  const vuetify = createVuetify({ components, directives })
  return mount(RocketCard, {
    props: { rocket },
    global: {
      plugins: [vuetify],
      components: { RocketImage },
    },
  })
}

describe('RocketCard', () => {
  it('renders rocket image, name, description, and emits select when clicked', async () => {
    const rocket: Rocket = {
      id: 164,
      full_name: 'Falcon 9 Block 5',
      description: 'Reusable orbital rocket manufactured by SpaceX.',
      image_url: 'https://example.com/falcon9.jpg',
      launch_cost: '52000000',
      maiden_flight: '2018-05-11',
      family: 'Falcon',
      active: true,
      reusable: true,
    }

    const wrapper = mountCard(rocket)

    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('Reusable orbital rocket manufactured by SpaceX.')
    expect(wrapper.text()).toContain('Falcon')
    expect(wrapper.text()).toContain('Active')
    expect(wrapper.text()).toContain('Reusable')
    expect(wrapper.find('[data-testid="rocket-image-fallback"]').exists()).toBe(false)

    await wrapper.find('[data-testid="rocket-card"]').trigger('click')
    expect(wrapper.emitted('select')).toEqual([[rocket]])
  })

  it('handles missing image_url and missing description gracefully', () => {
    const rocket: Rocket = {
      id: 522,
      full_name: 'Starship V3',
      description: null,
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      isCustom: true,
    }

    const wrapper = mountCard(rocket)

    expect(wrapper.text()).toContain('Starship V3')
    expect(wrapper.text()).toContain('No description available for this rocket.')
    expect(wrapper.text()).toContain('Added locally')
    expect(wrapper.text()).toContain('First flight: TBD')
    expect(wrapper.find('[data-testid="rocket-image-fallback"]').exists()).toBe(true)
  })
})
