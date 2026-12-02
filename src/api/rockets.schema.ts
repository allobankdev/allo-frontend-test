/**
 * zod 4 schemas for Launch Library 2 (2.2.0) `config/launcher` in detailed mode.
 *
 * Written with `zod/mini` (functional, tree shakable API): this file sits on
 * the first render path, and mini keeps the full zod class API out of the
 * entry chunk (the lazily loaded create form still uses classic zod).
 *
 * Every field except `id` and `name` is treated as optional: missing or
 * malformed values become `null` (via `.catch(null)`) so one odd field never
 * breaks the whole list. Unknown keys are stripped.
 */
import { z } from 'zod/mini'

/** Value or null. Missing key, null, or wrong type all resolve to null. */
const nullable = <T extends z.ZodMiniType>(schema: T) => z.catch(z.nullable(schema), null)

const nullableString = nullable(z.string())
const nullableNumber = nullable(z.number())
const nullableBoolean = nullable(z.boolean())

/** Non empty trimmed string, otherwise null. */
const nullableText = z.pipe(nullableString, z.transform((value: string | null) => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}))

/**
 * `launch_cost` arrives as a string in list responses ("52000000") and as a
 * number in detail responses (52000000). Normalised to a finite number or null.
 */
export const launchCostSchema = z.pipe(
  nullable(z.union([z.string(), z.number()])),
  z.transform((value: string | number | null) => {
    if (value === null) return null
    const parsed = typeof value === 'number' ? value : Number(value.replace(/[^\d.]/g, '') || Number.NaN)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
  }),
)

/** `YYYY-MM-DD` date string or null. */
export const isoDateSchema = z.pipe(nullableString, z.transform((value: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : null,
))

export const agencySchema = z.object({
  id: nullableNumber,
  name: nullableText,
  abbrev: nullableText,
  type: nullableText,
  country_code: nullableText,
  wiki_url: nullableText,
  info_url: nullableText,
})

export const launcherSchema = z.object({
  id: z.int(),
  url: nullableString,
  name: z.string(),
  full_name: nullableText,
  description: nullableText,
  family: nullableText,
  variant: nullableText,
  alias: nullableText,
  active: nullableBoolean,
  reusable: nullableBoolean,
  manufacturer: nullable(agencySchema),
  min_stage: nullableNumber,
  max_stage: nullableNumber,
  length: nullableNumber,
  diameter: nullableNumber,
  maiden_flight: isoDateSchema,
  launch_cost: launchCostSchema,
  launch_mass: nullableNumber,
  leo_capacity: nullableNumber,
  gto_capacity: nullableNumber,
  to_thrust: nullableNumber,
  apogee: nullableNumber,
  vehicle_range: nullableNumber,
  image_url: nullableText,
  info_url: nullableText,
  wiki_url: nullableText,
  total_launch_count: nullableNumber,
  successful_launches: nullableNumber,
  failed_launches: nullableNumber,
  pending_launches: nullableNumber,
})

export const launcherListSchema = z.object({
  count: nullableNumber,
  next: nullableString,
  previous: nullableString,
  results: z.array(launcherSchema),
})

export type ApiAgency = z.output<typeof agencySchema>
export type ApiLauncher = z.output<typeof launcherSchema>
export type ApiLauncherList = z.output<typeof launcherListSchema>
