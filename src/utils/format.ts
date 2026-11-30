const PLACEHOLDER = 'N/A'

export function formatCost(value: number | null): string {
  if (value === null) return PLACEHOLDER
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: string | null): string {
  if (!value) return PLACEHOLDER
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return PLACEHOLDER
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function formatText(value: string | null, fallback = PLACEHOLDER): string {
  return value && value.trim() ? value : fallback
}