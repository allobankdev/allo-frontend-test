import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketDetailCard from '@/components/RocketDetailCard.vue'
import RocketImage from '@/components/RocketImage.vue'
import StateFeedback from '@/components/StateFeedback.vue'
import type { Rocket } from '@/types/rocket'

const vuetify = createVuetify({ components, directives })

describe('Rocket UI components', () => {
  it('RocketImage renders fallback placeholder when src is null', () => {
    const wrapper = mount(RocketImage, {
      props: {
        src: null,
        alt: 'Starship V3',
      },
      global: {
        plugins: [vuetify],
      },
    })

    expect(wrapper.text()).toContain('No image available')
  })

  it('RocketDetailCard renders graceful fallbacks for missing optional fields', () => {
    const sparseRocket: Rocket = {
      id: '522',
      isLocal: false,
      fullName: 'Starship V3',
      description: '',
      imageUrl: null,
      launchCost: null,
      countryCode: null,
      maidenFlight: null,
      active: false,
      reusable: true,
    }

    const wrapper = mount(RocketDetailCard, {
      props: {
        rocket: sparseRocket,
      },
      global: {
        plugins: [vuetify],
        components: { RocketImage },
      },
    })

    expect(wrapper.text()).toContain('Starship V3')
    expect(wrapper.text()).toContain('No description available.')
    expect(wrapper.text()).toContain('N/A')
    expect(wrapper.text()).toContain('Unknown')
    expect(wrapper.text()).toContain('No image available')
  })

  it('StateFeedback emits retry on error mode and clear on empty mode', async () => {
    const errorWrapper = mount(StateFeedback, {
      props: {
        mode: 'error',
        message: 'API rate limit reached',
      },
      global: {
        plugins: [vuetify],
      },
    })

    expect(errorWrapper.text()).toContain('API rate limit reached')
    await errorWrapper.find('button').trigger('click')
    expect(errorWrapper.emitted('retry')).toHaveLength(1)

    const emptyWrapper = mount(StateFeedback, {
      props: {
        mode: 'empty',
      },
      global: {
        plugins: [vuetify],
      },
    })

    await emptyWrapper.find('button').trigger('click')
    expect(emptyWrapper.emitted('clear')).toHaveLength(1)
  })
})
