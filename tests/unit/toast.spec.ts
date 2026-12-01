import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { VApp } from 'vuetify/components'
import AppToaster from '@/components/app/AppToaster.vue'
import { DEFAULT_TOAST_TIMEOUT, MAX_TOASTS, useToast } from '@/composables/useToast'
import vuetify from '@/plugins/vuetify'

afterEach(() => {
  useToast().clear()
  vi.useRealTimers()
})

describe('useToast', () => {
  it('queues toasts with tone defaults and auto dismisses them', () => {
    vi.useFakeTimers()
    const toast = useToast()
    const id = toast.show({ message: 'Saved' })
    expect(toast.toasts.value).toEqual([
      expect.objectContaining({ id, message: 'Saved', tone: 'info', timeout: DEFAULT_TOAST_TIMEOUT.info }),
    ])
    vi.advanceTimersByTime(DEFAULT_TOAST_TIMEOUT.info)
    expect(toast.toasts.value).toEqual([])
  })

  it('keeps timeout 0 toasts until dismissed and caps the queue', () => {
    vi.useFakeTimers()
    const toast = useToast()
    const sticky = toast.show({ message: 'Sticky', timeout: 0 })
    for (let i = 0; i < MAX_TOASTS; i++) toast.show({ message: `n${i}` })
    expect(toast.toasts.value).toHaveLength(MAX_TOASTS)
    expect(toast.toasts.value.some(item => item.id === sticky)).toBe(false)
    vi.advanceTimersByTime(60_000)
    expect(toast.toasts.value).toEqual([])
  })

  it('pauses while hovered and resumes after', () => {
    vi.useFakeTimers()
    const toast = useToast()
    const id = toast.show({ message: 'Hold on', timeout: 2000 })
    vi.advanceTimersByTime(1500)
    toast.pause(id)
    vi.advanceTimersByTime(10_000)
    expect(toast.toasts.value).toHaveLength(1)
    toast.resume(id)
    vi.advanceTimersByTime(999)
    expect(toast.toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('runAction dismisses then calls the handler', () => {
    const onAction = vi.fn()
    const toast = useToast()
    const id = toast.show({ message: 'x', actionLabel: 'Undo', onAction })
    toast.runAction(id)
    expect(onAction).toHaveBeenCalledOnce()
    expect(toast.toasts.value).toEqual([])
  })
})

describe('AppToaster', () => {
  function mountToaster () {
    return mount({ render: () => h(VApp, () => h(AppToaster)) }, {
      attachTo: document.body,
      global: { plugins: [vuetify] },
    })
  }

  it('renders errors in an assertive region and others in a polite one', async () => {
    const wrapper = mountToaster()
    const toast = useToast()
    const onAction = vi.fn()
    toast.show({ message: 'Rocket added', tone: 'success', actionLabel: 'View', onAction })
    toast.show({ message: 'Couldn\'t add rocket', tone: 'error', actionLabel: 'Retry' })
    await nextTick()

    const polite = wrapper.get('[data-testid="toaster-polite"]')
    const assertive = wrapper.get('[data-testid="toaster-assertive"]')
    expect(polite.attributes('aria-live')).toBe('polite')
    expect(assertive.attributes('aria-live')).toBe('assertive')
    expect(polite.text()).toContain('Rocket added')
    expect(assertive.text()).toContain('Couldn\'t add rocket')

    await polite.get('.toast__action').trigger('click')
    expect(onAction).toHaveBeenCalledOnce()

    await assertive.get('[aria-label="Dismiss notification"]').trigger('click')
    expect(toast.toasts.value).toEqual([])
    wrapper.unmount()
  })
})
