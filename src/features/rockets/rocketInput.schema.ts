/**
 * Validation for the "Add a rocket" form. One zod schema drives both the
 * live per field messages in the dialog and the final parse on submit, so the
 * two can never disagree.
 *
 * Form values are what the inputs hold (strings, booleans). The schema trims,
 * turns blanks into null, coerces the cost to a number and returns a
 * `RocketInput` ready for `createLocalRocket`.
 */
import { z } from 'zod'
import { ALPHA3_TO_ALPHA2 } from '@/lib/format'
import type { RocketInput } from './model'

export const NAME_MIN = 2
export const NAME_MAX = 80
export const DESCRIPTION_MIN = 10
export const DESCRIPTION_MAX = 600
export const FAMILY_MAX = 60
/** Sanity cap: nothing has ever cost a trillion dollars per launch. */
export const COST_MAX = 1_000_000_000_000

/** Raw values held by the form inputs. */
export interface RocketFormValues {
  name: string
  description: string
  imageUrl: string
  /** Free text so people can type "62,000,000" or "$62000000". */
  cost: string
  countryCode: string | null
  firstFlight: string
  family: string | null
  active: boolean
  reusable: boolean
}

export type RocketFormField = keyof RocketFormValues

export const emptyRocketForm = (): RocketFormValues => ({
  name: '',
  description: '',
  imageUrl: '',
  cost: '',
  countryCode: null,
  firstFlight: '',
  family: null,
  active: true,
  reusable: false,
})

/** "" / whitespace / null / undefined -> null, other strings trimmed. */
const blankToNull = (value: unknown): unknown => {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

/** "$62,000,000" -> 62000000, "" -> null, "abc" -> NaN (rejected below). */
export function parseCost (value: unknown): number | null {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return null
  const cleaned = value.replace(/[\s,$_]/g, '')
  if (cleaned === '') return null
  return Number(cleaned)
}

const normalizeName = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase()

/** True when `name` matches one of `existing`, ignoring case and extra spaces. */
export function isDuplicateName (name: string, existing: Iterable<string>): boolean {
  const target = normalizeName(name)
  if (!target) return false
  for (const other of existing) {
    if (normalizeName(other) === target) return true
  }
  return false
}

export const COUNTRY_CODES: readonly string[] = Object.keys(ALPHA3_TO_ALPHA2)

const isValidIsoDate = (value: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, y, m, d] = match
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
  return date.getUTCFullYear() === Number(y) && date.getUTCMonth() === Number(m) - 1 && date.getUTCDate() === Number(d)
}

/**
 * Build the schema. `existingNames` powers the case insensitive uniqueness
 * check; pass the names currently in the list (remote and local).
 */
export function createRocketInputSchema (existingNames: Iterable<string> = []) {
  const names = [...existingNames]

  return z.object({
    name: z
      .string({ error: 'Give your rocket a name.' })
      .trim()
      .min(1, { error: 'Give your rocket a name.' })
      .min(NAME_MIN, { error: `Use at least ${NAME_MIN} characters.` })
      .max(NAME_MAX, { error: `Keep it under ${NAME_MAX + 1} characters.` })
      .refine(value => !isDuplicateName(value, names), { error: 'A rocket with this name already exists.' }),

    description: z
      .string({ error: 'Add a short description.' })
      .trim()
      .min(1, { error: 'Add a short description.' })
      .min(DESCRIPTION_MIN, { error: `Write at least ${DESCRIPTION_MIN} characters.` })
      .max(DESCRIPTION_MAX, { error: `Keep it under ${DESCRIPTION_MAX + 1} characters.` }),

    imageUrl: z.preprocess(
      blankToNull,
      z.url({ protocol: /^https?$/, error: 'Use a full link starting with http:// or https://' }).nullable(),
    ),

    cost: z.preprocess(
      parseCost,
      z
        .number({ error: 'Enter a number, like 62000000.' })
        .positive({ error: 'Cost must be more than zero.' })
        .max(COST_MAX, { error: 'That looks too high. Double check the amount.' })
        .nullable(),
    ),

    countryCode: z.preprocess(
      value => {
        const cleaned = blankToNull(value)
        return typeof cleaned === 'string' ? cleaned.toUpperCase() : cleaned
      },
      z
        .string()
        .refine(code => COUNTRY_CODES.includes(code), { error: 'Pick a country from the list.' })
        .nullable(),
    ),

    firstFlight: z.preprocess(
      blankToNull,
      z.string().refine(isValidIsoDate, { error: 'Use a valid date.' }).nullable(),
    ),

    family: z.preprocess(
      blankToNull,
      z.string().max(FAMILY_MAX, { error: `Keep it under ${FAMILY_MAX + 1} characters.` }).nullable(),
    ),

    active: z.boolean().catch(true),
    reusable: z.boolean().catch(false),
  }).transform((values): RocketInput => ({
    name: values.name.replace(/\s+/g, ' '),
    description: values.description,
    imageUrl: values.imageUrl,
    costUsd: values.cost,
    countryCode: values.countryCode,
    firstFlight: values.firstFlight,
    family: values.family,
    active: values.active,
    reusable: values.reusable,
  }))
}

export type RocketInputSchema = ReturnType<typeof createRocketInputSchema>

export type RocketFormErrors = Partial<Record<RocketFormField, string>>

export type ValidationResult =
  | { success: true, data: RocketInput, errors: RocketFormErrors }
  | { success: false, data: null, errors: RocketFormErrors }

/** Parse form values; first message per field on failure. */
export function validateRocketForm (values: RocketFormValues, existingNames: Iterable<string> = []): ValidationResult {
  const result = createRocketInputSchema(existingNames).safeParse(values)
  if (result.success) return { success: true, data: result.data, errors: {} }
  const errors: RocketFormErrors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0] as RocketFormField | undefined
    if (field && !errors[field]) errors[field] = issue.message
  }
  return { success: false, data: null, errors }
}
