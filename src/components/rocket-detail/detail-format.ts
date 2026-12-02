/**
 * Small, detail screen only presentation helpers. Shared formatters live in
 * src/lib/format.ts; these build on them.
 */
import type { Rocket } from '@/features/rockets/model'
import { ALPHA3_TO_ALPHA2, parseIsoDate } from '@/lib/format'

const DAY_MS = 86_400_000

const relativeFormat = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })

/**
 * "2018-05-11" -> "8 years ago", a future date -> "in 3 months",
 * invalid or null -> null (callers simply omit the hint).
 */
export function formatRelativeDate (value: string | null | undefined, now: Date = new Date()): string | null {
  const date = parseIsoDate(value)
  if (!date) return null
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const days = Math.round((date.getTime() - today) / DAY_MS)
  const abs = Math.abs(days)
  if (abs >= 365) return relativeFormat.format(Math.trunc(days / 365.25), 'year')
  if (abs >= 30) return relativeFormat.format(Math.trunc(days / 30.44), 'month')
  return relativeFormat.format(days, 'day')
}

/** "USA" -> ["US"], "USA,NZL" -> ["US", "NZ"], unknown codes dropped. */
export function toAlpha2Codes (code: string | null | undefined): string[] {
  if (!code) return []
  return code
    .split(',')
    .map(part => part.trim().toUpperCase())
    .map(part => (part.length === 2 ? part : ALPHA3_TO_ALPHA2[part]))
    .filter((part): part is string => !!part && /^[A-Z]{2}$/.test(part))
}

export type StatusTone = 'active' | 'retired' | 'unknown'

export function rocketStatus (active: Rocket['active']): { label: string, tone: StatusTone } {
  if (active === true) return { label: 'Active', tone: 'active' }
  if (active === false) return { label: 'Retired', tone: 'retired' }
  return { label: 'Status unknown', tone: 'unknown' }
}

/** Reusable pill copy, or null when the API does not say. */
export function reusableLabel (reusable: Rocket['reusable']): string | null {
  if (reusable === true) return 'Reusable'
  if (reusable === false) return 'Expendable'
  return null
}

/** "Falcon / Block 5" style eyebrow; null when neither is known. */
export function rocketEyebrow (rocket: Pick<Rocket, 'family' | 'variant'>): string | null {
  const variant = rocket.variant && !/^n\/?a$/i.test(rocket.variant) ? rocket.variant : null
  const parts = [rocket.family, variant].filter((part): part is string => !!part)
  return parts.length > 0 ? parts.join(' / ') : null
}

/** View transition names shared with the list card (see src/router/view-transitions.ts). */
export { imageTransitionName, nameTransitionName } from '@/router/view-transitions'

/**
 * Hero photo aspect ratio, same as the list card (4:3) so the shared element
 * morph never crops and the split layout stays balanced. Mirrored by DetailSkeleton.
 */
export const HERO_ASPECT_RATIO = 4 / 3
