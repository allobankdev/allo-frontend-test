import { describe, expect, it } from 'vitest'
import { useAddRocketForm } from '../useAddRocketForm'

function validate (rules: Array<(v: string) => true | string>, value: string): true | string {
  for (const rule of rules) {
    const result = rule(value)
    if (result !== true) {
      return result
    }
  }
  return true
}

describe('useAddRocketForm', () => {
  it('requires a name and nothing else', () => {
    const { rules } = useAddRocketForm()

    expect(validate(rules.name, '')).toBe('Name is required')
    expect(validate(rules.name, 'Nova')).toBe(true)
    expect(validate(rules.description, '')).toBe(true)
    expect(validate(rules.imageUrl, '')).toBe(true)
    expect(validate(rules.cost, '')).toBe(true)
    expect(validate(rules.country, '')).toBe(true)
    expect(validate(rules.firstFlight, '')).toBe(true)
  })

  it('rejects a name that is too long', () => {
    const { rules } = useAddRocketForm()
    expect(validate(rules.name, 'x'.repeat(101))).toBe('Name must be at most 100 characters')
  })

  it('turns empty optional fields into null and the cost into a number', () => {
    const { fields, toInput } = useAddRocketForm()
    fields.name = '  Nova '
    fields.cost = '2500000'
    fields.country = ' Indonesia '

    expect(toInput()).toEqual({
      name: 'Nova',
      description: null,
      imageUrl: null,
      costPerLaunch: 2500000,
      country: 'Indonesia',
      firstFlight: null,
    })
  })

  it('clears every field on reset', () => {
    const { fields, reset, toInput } = useAddRocketForm()
    fields.name = 'Nova'
    fields.description = 'x'
    reset()

    expect(toInput()).toMatchObject({ name: '', description: null })
  })
})
