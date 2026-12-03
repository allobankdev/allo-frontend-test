import type { LauncherDto } from '@/api/launchers'

/** Trimmed copies of real LL2 2.2.0 records, including the missing-data cases. */
export const falcon9: LauncherDto = {
  id: 164,
  name: 'Falcon 9',
  full_name: 'Falcon 9 Block 5',
  description: 'Falcon 9 is a two-stage rocket designed and manufactured by SpaceX.',
  image_url: 'https://example.com/falcon9.jpg',
  launch_cost: '52000000',
  maiden_flight: '2018-05-11',
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
}

export const falconHeavy: LauncherDto = {
  id: 161,
  name: 'Falcon Heavy',
  full_name: 'Falcon Heavy',
  description: 'Falcon Heavy is composed of three reusable Falcon 9 nine-engine cores.',
  image_url: 'https://example.com/falcon-heavy.jpg',
  launch_cost: '90000000',
  maiden_flight: '2018-02-06',
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
}

/** Like "Super Heavy Prototype" in the real data: no cost, no first flight, no image. */
export const prototype: LauncherDto = {
  id: 463,
  name: 'Super Heavy',
  full_name: 'Super Heavy Prototype',
  description: 'Prototype booster.',
  image_url: null,
  launch_cost: null,
  maiden_flight: null,
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
}

export function listResponse (results: LauncherDto[]) {
  return { count: results.length, next: null, previous: null, results }
}

export function jsonResponse (body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
