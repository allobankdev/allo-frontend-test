import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import ScrollToTopButton from '@/components/common/ScrollToTopButton.vue'

const vuetify = createVuetify({ components, directives })

// jsdom never fires transitionend, so render the transition as a plain wrapper.
const global = {
  plugins: [vuetify],
  stubs: { VFabTransition: { template: '<slot />' } },
}

function setScrollY (value: number) {
  Object.defineProperty(window, 'scrollY', { value, configurable: true })
  window.dispatchEvent(new Event('scroll'))
}

afterEach(() => {
  setScrollY(0)
  vi.restoreAllMocks()
})

describe('ScrollToTopButton', () => {
  it('shows only after scrolling past the threshold', async () => {
    const wrapper = mount(ScrollToTopButton, { props: { threshold: 300 }, global, attachTo: document.body })
    const button = () => wrapper.find('[aria-label="Go to top of page"]')

    expect(button().isVisible()).toBe(false)

    setScrollY(500)
    await nextTick()
    expect(button().isVisible()).toBe(true)

    setScrollY(100)
    await nextTick()
    expect(button().isVisible()).toBe(false)
    wrapper.unmount()
  })

  it('scrolls the window to the top when clicked', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mount(ScrollToTopButton, { global })
    setScrollY(800)
    await nextTick()

    await wrapper.find('[aria-label="Go to top of page"]').trigger('click')

    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
    wrapper.unmount()
  })

  it('stops listening to scroll when unmounted', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(ScrollToTopButton, { global })
    wrapper.unmount()
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})
