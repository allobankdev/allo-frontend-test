import { describe, expect, it } from 'vitest'
import { scrollPositionFor } from '@/router/scroll'

describe('scrollPositionFor', () => {
  it('starts at the top on the first navigation, even with a saved position (reload)', () => {
    expect(scrollPositionFor(true, { left: 0, top: 1500 })).toEqual({ left: 0, top: 0 })
  })

  it('returns to the saved position on back / forward', () => {
    expect(scrollPositionFor(false, { left: 0, top: 1200 })).toEqual({ left: 0, top: 1200 })
  })

  it('starts at the top on a new navigation', () => {
    expect(scrollPositionFor(false, null)).toEqual({ left: 0, top: 0 })
  })
})
