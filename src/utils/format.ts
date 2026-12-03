export const formatCost = (v?: number) =>
  v === undefined ? undefined : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(v)

export const formatDate = (v?: string) => {
  const d = v ? new Date(v) : undefined
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : undefined
}

export const formatCountry = (code?: string) => {
  if (!code) return undefined
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code.slice(0, 2)) ?? code } catch { return code }
}

export const formatNumber = (v?: number, unit = '') =>
  v === undefined ? undefined : `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v)}${unit ? ` ${unit}` : ''}`
