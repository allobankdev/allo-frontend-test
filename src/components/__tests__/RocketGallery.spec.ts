import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketImage from '@/components/common/RocketImage.vue'
import RocketGallery from '@/components/rocket/RocketGallery.vue'
import type { RocketPhoto } from '@/types/photo'

const vuetify = createVuetify({ components, directives })

const photos: RocketPhoto[] = [
  { src: 'https://x/own.jpg', caption: null, credit: null },
  { src: 'https://x/a.jpg', caption: 'Liftoff', credit: { label: 'Wikimedia Commons', url: 'https://en.wikipedia.org/wiki/File:A.jpg' } },
  { src: 'https://x/b.jpg', caption: 'On the pad', credit: { label: 'Wikimedia Commons', url: 'https://en.wikipedia.org/wiki/File:B.jpg' } },
]

function mountGallery (list: RocketPhoto[]) {
  return mount(RocketGallery, {
    props: { photos: list, alt: 'Falcon 1' },
    global: { plugins: [vuetify] },
  })
}

describe('RocketGallery', () => {
  it('shows a counter and one thumbnail per photo', () => {
    const wrapper = mountGallery(photos)
    expect(wrapper.find('.rocket-gallery__counter').text()).toBe('1 / 3')
    expect(wrapper.findAll('.rocket-gallery__thumb')).toHaveLength(3)
  })

  it('jumps to a photo from its thumbnail and shows its caption and credit', async () => {
    const wrapper = mountGallery(photos)
    await wrapper.findAll('.rocket-gallery__thumb')[2].trigger('click')

    expect(wrapper.find('.rocket-gallery__counter').text()).toBe('3 / 3')
    expect(wrapper.text()).toContain('On the pad')
    expect(wrapper.find('.rocket-gallery__credit').attributes('href')).toBe('https://en.wikipedia.org/wiki/File:B.jpg')
  })

  it('moves with the arrow keys and wraps around', async () => {
    const wrapper = mountGallery(photos)
    const gallery = wrapper.find('.rocket-gallery')

    await gallery.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.find('.rocket-gallery__counter').text()).toBe('3 / 3')

    await gallery.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.find('.rocket-gallery__counter').text()).toBe('1 / 3')
  })

  it('leaves out a photo that fails to load', async () => {
    const wrapper = mountGallery(photos)
    wrapper.findComponent(RocketImage).vm.$emit('failed')
    await nextTick()

    expect(wrapper.find('.rocket-gallery__counter').text()).toBe('1 / 2')
    expect(wrapper.findAll('.rocket-gallery__thumb')).toHaveLength(2)
  })

  it('shows a single image without arrows, counter or thumbnails', () => {
    const wrapper = mountGallery(photos.slice(0, 1))
    expect(wrapper.find('.rocket-gallery__counter').exists()).toBe(false)
    expect(wrapper.find('.rocket-gallery__thumbs').exists()).toBe(false)
    expect(wrapper.find('[aria-label="Next photo"]').exists()).toBe(false)
  })
})
