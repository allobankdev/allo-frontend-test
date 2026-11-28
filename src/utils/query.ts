import type { LocationQueryValue } from 'vue-router'

export function getQueryString (value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  const firstValue = Array.isArray(value) ? value[0] : value

  return firstValue ?? ''
}
