import { describe, expect, it } from 'vitest'
import {
  createRocketInputSchema,
  DESCRIPTION_MAX,
  emptyRocketForm,
  isDuplicateName,
  NAME_MAX,
  parseCost,
  type RocketFormValues,
  validateRocketForm,
} from '@/features/rockets/rocketInput.schema'

const valid = (overrides: Partial<RocketFormValues> = {}): RocketFormValues => ({
  ...emptyRocketForm(),
  name: 'Starhopper',
  description: 'A test vehicle that hopped around Boca Chica.',
  ...overrides,
})

describe('rocket input schema', () => {
  it('parses a minimal form and turns blanks into null', () => {
    const result = validateRocketForm(valid())
    expect(result.success).toBe(true)
    expect(result.data).toEqual({
      name: 'Starhopper',
      description: 'A test vehicle that hopped around Boca Chica.',
      imageUrl: null,
      costUsd: null,
      countryCode: null,
      firstFlight: null,
      family: null,
      active: true,
      reusable: false,
    })
  })

  it('parses every optional field', () => {
    const result = createRocketInputSchema().parse(valid({
      name: '  Big   Falcon  ',
      imageUrl: ' https://example.com/a.png ',
      cost: '$62,000,000',
      countryCode: 'usa',
      firstFlight: '2019-07-25',
      family: ' Starship ',
      active: false,
      reusable: true,
    }))
    expect(result).toMatchObject({
      name: 'Big Falcon',
      imageUrl: 'https://example.com/a.png',
      costUsd: 62_000_000,
      countryCode: 'USA',
      firstFlight: '2019-07-25',
      family: 'Starship',
      active: false,
      reusable: true,
    })
  })

  it.each([
    ['name', '', 'Give your rocket a name.'],
    ['name', 'A', 'Use at least 2 characters.'],
    ['name', 'x'.repeat(NAME_MAX + 1), 'Keep it under 81 characters.'],
    ['description', '', 'Add a short description.'],
    ['description', 'Too short', 'Write at least 10 characters.'],
    ['description', 'x'.repeat(DESCRIPTION_MAX + 1), 'Keep it under 601 characters.'],
    ['imageUrl', 'not a url', 'Use a full link starting with http:// or https://'],
    ['imageUrl', 'ftp://example.com/a.png', 'Use a full link starting with http:// or https://'],
    ['cost', 'abc', 'Enter a number, like 62000000.'],
    ['cost', '0', 'Cost must be more than zero.'],
    ['cost', '-5', 'Cost must be more than zero.'],
    ['countryCode', 'XYZ', 'Pick a country from the list.'],
    ['firstFlight', '2020-02-31', 'Use a valid date.'],
    ['firstFlight', 'yesterday', 'Use a valid date.'],
  ] as const)('rejects %s = %j', (field, value, message) => {
    const result = validateRocketForm(valid({ [field]: value }))
    expect(result.success).toBe(false)
    expect(result.errors[field]).toBe(message)
  })

  it('rejects names that already exist, ignoring case and spacing', () => {
    const result = validateRocketForm(valid({ name: '  falcon   9 block 5 ' }), ['Falcon 9 Block 5'])
    expect(result.errors.name).toBe('A rocket with this name already exists.')
    expect(validateRocketForm(valid({ name: 'Falcon 10' }), ['Falcon 9 Block 5']).success).toBe(true)
  })

  it('reports one message per invalid field', () => {
    const result = validateRocketForm(emptyRocketForm())
    expect(result.success).toBe(false)
    expect(Object.keys(result.errors).sort()).toEqual(['description', 'name'])
  })
})

describe('helpers', () => {
  it('parseCost understands formatted input', () => {
    expect(parseCost('')).toBeNull()
    expect(parseCost('  ')).toBeNull()
    expect(parseCost('1,500')).toBe(1500)
    expect(parseCost('$ 2_000')).toBe(2000)
    expect(parseCost(12)).toBe(12)
    expect(parseCost('12abc')).toBeNaN()
  })

  it('isDuplicateName ignores blank input', () => {
    expect(isDuplicateName('', [''])).toBe(false)
    expect(isDuplicateName('ATLAS', ['atlas'])).toBe(true)
  })
})
