import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import AddRocketDialog from '../AddRocketDialog.vue'

describe('AddRocketDialog', () => {
  let activeWrapper: ReturnType<typeof mount> | null = null

  afterEach(() => {
    activeWrapper?.unmount()
    activeWrapper = null
    document.body.innerHTML = ''
  })

  function mountDialog (modelValue = true) {
    const vuetify = createVuetify({ components, directives })
    activeWrapper = mount(AddRocketDialog, {
      attachTo: document.body,
      props: { modelValue },
      global: {
        plugins: [vuetify],
      },
    })
    return activeWrapper
  }

  it('prevents submission when required fields are blank', async () => {
    const wrapper = mountDialog(true)
    const body = new DOMWrapper(document.body)

    await body.find('[data-testid="add-rocket-form"]').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(document.body.textContent).toContain('Rocket name is required')
  })

  it('emits normalized payload including empty optional fields and closes dialog', async () => {
    const wrapper = mountDialog(true)
    const body = new DOMWrapper(document.body)

    await body.find('[data-testid="input-name"] input').setValue('Starship Block 4')
    await body.find('[data-testid="input-description"] textarea').setValue('Next-generation orbital vehicle.')
    await body.find('[data-testid="input-country"] input').setValue('usa')

    await body.find('[data-testid="add-rocket-form"]').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.emitted('submit')).toEqual([
      [
        {
          full_name: 'Starship Block 4',
          description: 'Next-generation orbital vehicle.',
          image_url: null,
          launch_cost: null,
          country_code: 'usa',
          maiden_flight: null,
          family: null,
          active: true,
          reusable: false,
        },
      ],
    ])
    expect(wrapper.emitted('update:modelValue')).toContainEqual([false])
  })
})
