import { describe, expect, it } from 'vitest'
import { maxLength, optionalDate, optionalHttpUrl, optionalNonNegativeNumber, required } from '../validation'

describe('required', () => {
  const rule = required('Name')

  it('rejects empty and whitespace-only values with a clear message', () => {
    expect(rule('')).toBe('Name is required')
    expect(rule('   ')).toBe('Name is required')
    expect(rule(null)).toBe('Name is required')
  })

  it('accepts text', () => {
    expect(rule('Falcon')).toBe(true)
  })
})

describe('maxLength', () => {
  it('counts trimmed characters', () => {
    const rule = maxLength('Name', 5)
    expect(rule('12345')).toBe(true)
    expect(rule('  12345  ')).toBe(true)
    expect(rule('123456')).toBe('Name must be at most 5 characters')
  })
})

describe('optionalHttpUrl', () => {
  it('accepts empty values and http(s) URLs', () => {
    expect(optionalHttpUrl('')).toBe(true)
    expect(optionalHttpUrl(undefined)).toBe(true)
    expect(optionalHttpUrl('https://example.com/a.png')).toBe(true)
    expect(optionalHttpUrl('http://example.com')).toBe(true)
  })

  it.each(['example.com', 'ftp://example.com', 'javascript:alert(1)', 'not a url'])('rejects %s', value => {
    expect(optionalHttpUrl(value)).toBe('Enter a valid http or https URL')
  })
})

describe('optionalNonNegativeNumber', () => {
  it('accepts empty, zero and positive numbers', () => {
    expect(optionalNonNegativeNumber('')).toBe(true)
    expect(optionalNonNegativeNumber('0')).toBe(true)
    expect(optionalNonNegativeNumber('1500000.5')).toBe(true)
  })

  it.each(['-1', 'abc', '1e999'])('rejects %s', value => {
    expect(optionalNonNegativeNumber(value)).toBe('Cost must be a number, zero or more')
  })
})

describe('optionalDate', () => {
  it('accepts empty and valid dates, rejects the rest', () => {
    expect(optionalDate('')).toBe(true)
    expect(optionalDate('2024-02-29')).toBe(true)
    expect(optionalDate('2024-13-45')).toBe('Enter a valid date')
    expect(optionalDate('soon')).toBe('Enter a valid date')
  })
})
