import { afterEach, describe, expect, it, vi } from 'vitest'
import { START_LOCATION, type RouteLocationNormalized } from 'vue-router'
import {
  imageTransitionName,
  morphTargetFor,
  nameTransitionName,
  shouldAnimateRoute,
} from '@/router/view-transitions'

function loc (name: string, path: string, params: Record<string, string> = {}): RouteLocationNormalized {
  return {
    name,
    path,
    params,
    fullPath: path,
    query: {},
    hash: '',
    matched: [{} as never],
    meta: {},
    redirectedFrom: undefined,
  } as unknown as RouteLocationNormalized
}

const list = loc('/', '/')
const detail = loc('/rockets/[id]', '/rockets/164', { id: '164' })

describe('route view transitions', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(document, 'startViewTransition')
  })

  it('morphs the opened rocket and the one returned from', () => {
    expect(morphTargetFor(detail, list)).toBe('164')
    expect(morphTargetFor(list, detail)).toBe('164')
    expect(morphTargetFor(loc('/[...path]', '/nope'), list)).toBeNull()
  })

  it('builds CSS safe, shared names', () => {
    expect(imageTransitionName('local-a.b')).toBe('rocket-image-local-a-b')
    expect(nameTransitionName('164')).toBe('rocket-name-164')
  })

  it('animates only real page changes in supporting browsers without reduced motion', () => {
    Object.assign(document, { startViewTransition: () => ({}) })
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(shouldAnimateRoute(detail, list)).toBe(true)
    // First navigation, and query only changes (filters), never animate.
    expect(shouldAnimateRoute(list, START_LOCATION)).toBe(false)
    expect(shouldAnimateRoute({ ...list, fullPath: '/?q=f' }, list)).toBe(false)

    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(shouldAnimateRoute(detail, list)).toBe(false)
  })

  it('falls back when the API is missing', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(shouldAnimateRoute(detail, list)).toBe(false)
  })
})
