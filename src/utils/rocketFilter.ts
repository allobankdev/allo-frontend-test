import type { Rocket } from '@/types/rocket'

export function filterRocketsByName (rockets: Rocket[], query: string): Rocket[] {
  const keyword = query.trim().toLowerCase()

  if (!keyword) {
    return rockets
  }

  return rockets.filter(rocket => rocket.name.toLowerCase().includes(keyword))
}
