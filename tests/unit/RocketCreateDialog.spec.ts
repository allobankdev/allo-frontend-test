import { flushPromises, mount } from '@vue/test-utils'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { VApp, VCard, VTextarea, VTextField } from 'vuetify/components'
import RocketCreateDialog from '@/components/rockets/RocketCreateDialog.vue'
import { useToast } from '@/composables/useToast'
import { rocketKeys } from '@/features/rockets/keys'
import { createLocalRocket, type Rocket } from '@/features/rockets/model'
import vuetify from '@/plugins/vuetify'
import { createTestQueryClient } from '../utils/withSetup'

beforeAll(() => {
  // happy-dom has no VisualViewport; Vuetify overlays read it for positioning.
  if (!('visualViewport' in window) || !window.visualViewport) {
    vi.stubGlobal('visualViewport', Object.assign(new EventTarget(), {
      width: 1024, height: 768, offsetLeft: 0, offsetTop: 0, pageLeft: 0, pageTop: 0, scale: 1,
    }))
  }
})

afterEach(() => {
  useToast().clear()
  document.body.innerHTML = ''
})

async function mountDialog (existing: Rocket[] = []) {
  const client = createTestQueryClient()
  client.setQueryData(rocketKeys.local(), existing)
  const open = ref(true)
  const updates: boolean[] = []
  const Host = defineComponent({
    setup: () => () => h(VApp, () => h(RocketCreateDialog, {
      'modelValue': open.value,
      'onUpdate:modelValue': (value: boolean) => {
        updates.push(value)
        open.value = value
      },
    })),
  })
  const wrapper = mount(Host, {
    attachTo: document.body,
    global: { plugins: [vuetify, [VueQueryPlugin, { queryClient: client }]] },
  })
  await flushPromises()
  await vi.waitFor(() => expect(document.querySelector('[data-testid="rocket-create-form"]')).not.toBeNull())

  const input = (label: string) => {
    const field = [...wrapper.findAllComponents(VTextField), ...wrapper.findAllComponents(VTextarea)]
      .find(component => (component.vm.$props as { label?: string }).label === label)
    if (!field) throw new Error(`No field labelled ${label}`)
    return field.find<HTMLInputElement>(label === 'Description' ? 'textarea' : 'input')
  }
  const form = () => wrapper.findComponent(VCard)
  const submitButton = () => document.querySelector<HTMLButtonElement>('[data-testid="rocket-create-submit"]')!
  const local = () => client.getQueryData<Rocket[]>(rocketKeys.local()) ?? []

  return { wrapper, client, open, updates, input, form, submitButton, local }
}

describe('RocketCreateDialog', () => {
  it('renders the form with the submit marked unavailable while empty', async () => {
    const { submitButton, wrapper } = await mountDialog()
    expect(document.body.textContent).toContain('Add a rocket')
    expect(submitButton().getAttribute('aria-disabled')).toBe('true')
    expect(submitButton().getAttribute('type')).toBe('submit')
    wrapper.unmount()
  })

  it('shows field errors and shakes on an invalid submit, without closing', async () => {
    const { form, updates, local, wrapper } = await mountDialog()
    await form().trigger('submit')
    await flushPromises()

    const text = document.body.textContent ?? ''
    expect(text).toContain('Give your rocket a name.')
    expect(text).toContain('Add a short description.')
    expect(text).toContain('2 fields need a fix.')
    expect(form().classes()).toContain('rcd--shake')
    expect(updates).toEqual([])
    expect(local()).toEqual([])
    wrapper.unmount()
  })

  it('validates the image link and cost as you go', async () => {
    const { input, wrapper } = await mountDialog()
    await input('Image link').trigger('focus')
    await input('Image link').setValue('notaurl')
    await input('Image link').trigger('blur')
    await input('Cost per launch').setValue('62000000')
    await flushPromises()

    const text = document.body.textContent ?? ''
    expect(text).toContain('Use a full link starting with http:// or https://')
    expect(text).toContain('About $62M per launch')
    wrapper.unmount()
  })

  it('rejects a duplicate name', async () => {
    const existing = createLocalRocket({ name: 'Starhopper', description: 'Hopped around once.' })
    const { input, form, updates, wrapper } = await mountDialog([existing])
    await input('Name').setValue('STARHOPPER')
    await input('Description').setValue('Another hopper with the same name.')
    await form().trigger('submit')
    await flushPromises()

    expect(document.body.textContent).toContain('A rocket with this name already exists.')
    expect(updates).toEqual([])
    wrapper.unmount()
  })

  it('closes, adds the rocket optimistically and resets on a valid submit', async () => {
    const { input, form, submitButton, updates, local, open, wrapper } = await mountDialog()
    await input('Name').setValue('Starhopper')
    await input('Description').setValue('A test vehicle that hopped around.')
    await input('Cost per launch').setValue('1,500,000')
    await flushPromises()
    expect(submitButton().getAttribute('aria-disabled')).toBe('false')

    await form().trigger('submit')
    expect(updates).toEqual([false])
    expect(open.value).toBe(false)

    await vi.waitFor(() => expect(local()).toHaveLength(1))
    await vi.waitFor(() => expect(local()[0]!.id).toMatch(/^local-/))
    expect(local()[0]).toMatchObject({ name: 'Starhopper', costUsd: 1_500_000 })
    expect(local()[0]!.pending).toBeUndefined()
    await vi.waitFor(() => expect(useToast().toasts.value[0]).toMatchObject({ message: 'Rocket added' }))

    // Reopening shows a fresh form.
    open.value = true
    await flushPromises()
    expect(input('Name').element.value).toBe('')
    wrapper.unmount()
  })

  it('cancel closes without adding anything', async () => {
    const { updates, local, wrapper } = await mountDialog()
    const cancel = [...document.querySelectorAll('button')].find(button => button.textContent?.trim() === 'Cancel')!
    cancel.click()
    await flushPromises()
    expect(updates).toEqual([false])
    expect(local()).toEqual([])
    wrapper.unmount()
  })
})
