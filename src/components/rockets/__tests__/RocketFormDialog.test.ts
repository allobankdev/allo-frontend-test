import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import RocketFormDialog from '../RocketFormDialog.vue'
import { mountWithPlugins } from '@/test/helpers'

function mountDialog() {
  return mountWithPlugins(RocketFormDialog, {
    props: { modelValue: true, existingNames: ['Falcon 9'], families: ['Falcon'] },
    attachTo: document.body,
  })
}

function control(label: string): HTMLInputElement | HTMLTextAreaElement {
  const field = [...document.querySelectorAll('.v-input')].find(element =>
    element.querySelector('label')?.textContent?.startsWith(label),
  )
  const input = field?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
  if (!input) throw new Error(`No field labelled ${label}`)
  return input
}

async function type(label: string, value: string) {
  const input = control(label)
  input.value = value
  input.dispatchEvent(new Event('input'))
  await flushPromises()
}

async function clickButton(text: string) {
  const button = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === text)
  if (!button) throw new Error(`No button ${text}`)
  button.click()
  await flushPromises()
}

describe('RocketFormDialog', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('blocks submit and shows errors for invalid fields', async () => {
    const wrapper = mountDialog()
    await flushPromises()

    await type('Name', 'falcon 9')
    await type('Image URL', 'javascript:alert(1)')
    await clickButton('Add rocket')

    expect(document.body.textContent).toContain('A rocket with this name already exists.')
    expect(document.body.textContent).toContain('Use an http or https URL.')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('emits clean values and closes on a valid submit', async () => {
    const wrapper = mountDialog()
    await flushPromises()

    await type('Name', '  New Glenn ')
    await type('Cost per launch', '68000000')
    await type('Country code', 'usa')
    await clickButton('Add rocket')

    expect(wrapper.emitted('submit')?.[0][0]).toMatchObject({
      name: 'New Glenn',
      costPerLaunch: 68_000_000,
      countryCode: 'USA',
      active: true,
    })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })
})
