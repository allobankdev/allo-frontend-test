import placeholderImage from '@/assets/rocket-placeholder.svg'

/** The one place for fallback text and images. */
export const FALLBACK = {
  name: 'Unnamed rocket',
  description: 'No description available.',
  notAvailable: 'Not available',
  family: 'Other',
  image: placeholderImage,
} as const

export function textOrFallback (value: string | null | undefined, fallback: string): string {
  const text = value?.trim()
  return text ? text : fallback
}
