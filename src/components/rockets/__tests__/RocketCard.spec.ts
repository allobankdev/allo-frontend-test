import { beforeAll, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import { createMemoryHistory, createRouter } from 'vue-router'
import RocketCard from '@/components/rockets/RocketCard.vue'
import { launcherListFixture } from '@/services/__fixtures__/launchers.fixture'
import { mapRawLauncherToRocket } from '@/utils/rocketMapper'
import type { Rocket } from '@/types/rocket'

const vuetify = createVuetify()
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: { template: '<div />' } },
    { path: '/rockets/:id', component: { template: '<div />' } },
  ],
})

function buildRocket (id: string, overrides: Partial<Rocket> = {}): Rocket {
  const dto = launcherListFixture.results.find(item => String(item.id) === id)
  if (!dto) throw new Error(`Missing fixture for ${id}`)
  return { ...mapRawLauncherToRocket(dto), ...overrides }
}

function mountCard (rocket: Rocket) {
  return mount(RocketCard, {
    props: { rocket },
    global: { plugins: [vuetify, router] },
  })
}

beforeAll(async () => {
  await router.push('/')
})

describe('RocketCard', () => {
  it('links to the rocket detail route', () => {
    const wrapper = mountCard(buildRocket('164'))

    expect(wrapper.find('a').attributes('href')).toBe('/rockets/164')
  })

  it('renders name, description, manufacturer and family', () => {
    const wrapper = mountCard(buildRocket('164'))

    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('SpaceX')
    expect(wrapper.text()).toContain('Falcon')
    expect(wrapper.text()).toContain('Falcon 9 is a reusable')
  })

  it('renders reusability and status metadata', () => {
    const wrapper = mountCard(buildRocket('164'))

    expect(wrapper.text()).toContain('Reusable')
    expect(wrapper.text()).toContain('Active')
  })

  it('shows the custom badge only for locally added rockets', () => {
    expect(mountCard(buildRocket('164', { isCustom: true })).text()).toContain('Custom')
    expect(mountCard(buildRocket('164')).text()).not.toContain('Custom')
  })

  it('falls back to the local placeholder when the image is missing', () => {
    const wrapper = mountCard(buildRocket('999'))
    const image = wrapper.findComponent({ name: 'VImg' })

    expect(String(image.props('src'))).toContain('rocket-placeholder')
  })

  it('applies the three-line clamp class to the description', () => {
    const wrapper = mountCard(buildRocket('164'))

    expect(wrapper.find('.rocket-card__description').exists()).toBe(true)
  })
})
