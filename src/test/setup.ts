import { afterEach } from 'vitest'

// Vuetify measures elements with ResizeObserver, which jsdom does not have.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Vuetify overlays (dialogs, menus) read visualViewport, which jsdom does not have.
globalThis.visualViewport ??= Object.assign(new EventTarget(), {
  width: 1024,
  height: 768,
  offsetLeft: 0,
  offsetTop: 0,
  pageLeft: 0,
  pageTop: 0,
  scale: 1,
}) as unknown as VisualViewport

// The form scrolls to its first error; jsdom has no layout, so scrolling does nothing.
Element.prototype.scrollIntoView ??= () => {}

afterEach(() => {
  localStorage.clear()
})
