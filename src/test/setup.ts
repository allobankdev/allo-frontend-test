// jsdom lacks ResizeObserver, which Vuetify components use.
class ResizeObserverStub {
  observe (): void {}
  unobserve (): void {}
  disconnect (): void {}
}

globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver
