/**
 * Global toast queue. Any code (components, mutation callbacks) can call
 * `useToast().show(...)`; <AppToaster /> mounted once in App.vue renders it.
 *
 * Module level state on purpose: there is exactly one toaster per app, and
 * mutation callbacks may fire after the component that started them is gone.
 */
import { readonly, shallowRef } from 'vue'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastOptions {
  message: string
  tone?: ToastTone
  /** Label for the single inline action button, e.g. "View" or "Retry". */
  actionLabel?: string
  /** Runs when the action is pressed; the toast is dismissed first. */
  onAction?: () => void
  /** Auto dismiss after this many ms. 0 keeps it until dismissed. */
  timeout?: number
}

export interface Toast {
  id: number
  message: string
  tone: ToastTone
  actionLabel?: string
  onAction?: () => void
  timeout: number
}

export const DEFAULT_TOAST_TIMEOUT: Readonly<Record<ToastTone, number>> = {
  success: 5000,
  info: 5000,
  error: 8000,
}

/** Older toasts are dropped beyond this many. */
export const MAX_TOASTS = 3

interface Timer {
  handle: ReturnType<typeof setTimeout> | null
  remaining: number
  startedAt: number
}

const toasts = shallowRef<Toast[]>([])
const timers = new Map<number, Timer>()
let nextId = 1

function startTimer (id: number, ms: number) {
  if (ms <= 0) return
  const timer: Timer = {
    handle: setTimeout(() => dismiss(id), ms),
    remaining: ms,
    startedAt: Date.now(),
  }
  timers.set(id, timer)
}

function clearTimer (id: number) {
  const timer = timers.get(id)
  if (timer?.handle) clearTimeout(timer.handle)
  timers.delete(id)
}

function dismiss (id: number): void {
  clearTimer(id)
  if (!toasts.value.some(toast => toast.id === id)) return
  toasts.value = toasts.value.filter(toast => toast.id !== id)
}

function show (options: ToastOptions): number {
  const tone = options.tone ?? 'info'
  const toast: Toast = {
    id: nextId++,
    message: options.message,
    tone,
    actionLabel: options.actionLabel,
    onAction: options.onAction,
    timeout: options.timeout ?? DEFAULT_TOAST_TIMEOUT[tone],
  }
  const next = [...toasts.value, toast]
  while (next.length > MAX_TOASTS) {
    const dropped = next.shift()!
    clearTimer(dropped.id)
  }
  toasts.value = next
  startTimer(toast.id, toast.timeout)
  return toast.id
}

/** Press the toast's action: dismiss, then run the callback. */
function runAction (id: number): void {
  const toast = toasts.value.find(item => item.id === id)
  if (!toast) return
  dismiss(id)
  toast.onAction?.()
}

/** Pause auto dismiss (hover / focus), so people can read and reach the action. */
function pause (id: number): void {
  const timer = timers.get(id)
  if (!timer?.handle) return
  clearTimeout(timer.handle)
  timer.handle = null
  timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
}

function resume (id: number): void {
  const timer = timers.get(id)
  if (!timer || timer.handle) return
  timer.startedAt = Date.now()
  timer.handle = setTimeout(() => dismiss(id), Math.max(timer.remaining, 1000))
}

function clear (): void {
  for (const id of timers.keys()) clearTimer(id)
  toasts.value = []
}

const api = {
  /** Visible toasts, oldest first. */
  toasts: readonly(toasts),
  show,
  dismiss,
  runAction,
  pause,
  resume,
  clear,
}

export type ToastApi = typeof api

export function useToast (): ToastApi {
  return api
}
