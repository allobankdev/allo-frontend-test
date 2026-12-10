/**
 * Setup environment jsdom untuk komponen Vuetify.
 * Vuetify memakai ResizeObserver/IntersectionObserver yang tidak ada di jsdom.
 */
class ObserverStub {
  observe (): void {}
  unobserve (): void {}
  disconnect (): void {}
  takeRecords (): [] { return [] }
}

globalThis.ResizeObserver ??= ObserverStub as unknown as typeof ResizeObserver
globalThis.IntersectionObserver ??= ObserverStub as unknown as typeof IntersectionObserver

if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList
}
