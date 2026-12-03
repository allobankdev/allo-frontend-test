import { describe, expect, it } from 'vitest'
import { getRocketStatus, getStatusFilterValue, statusLabel } from '@/utils/rocketStatus'

describe('getRocketStatus', () => {
  it('is active when active and flown', () => {
    expect(getRocketStatus({ active: true, firstFlight: '2018-05-11' })).toBe('active')
  })

  it('is inactive when not flown yet or unknown', () => {
    expect(getRocketStatus({ active: true, firstFlight: null })).toBe('inactive')
    expect(getRocketStatus({ active: null, firstFlight: '2020-01-01' })).toBe('inactive')
  })

  it('is retired when no longer active', () => {
    expect(getRocketStatus({ active: false, firstFlight: '2006-03-24' })).toBe('retired')
  })

  it('has readable labels', () => {
    expect(statusLabel('retired')).toBe('Retired')
    expect(statusLabel('local')).toBe('Local')
  })
})

describe('getStatusFilterValue', () => {
  it('puts rockets added in the app in the Local category', () => {
    expect(getStatusFilterValue({ active: null, firstFlight: null, isLocal: true })).toBe('local')
    expect(getStatusFilterValue({ active: true, firstFlight: null, isLocal: false })).toBe('inactive')
  })
})
