import type { ApiRocket } from '@/features/rockets/api/apiTypes'
import type { Rocket } from '@/features/rockets/types'

export function apiRocket (overrides: Partial<ApiRocket> = {}): ApiRocket {
  return {
    id: 164,
    name: 'Falcon 9 Block 5',
    full_name: 'Falcon 9 Block 5',
    description: 'A reusable rocket.',
    family: 'Falcon',
    active: true,
    image_url: 'https://example.com/falcon.jpg',
    launch_cost: '52000000',
    maiden_flight: '2018-05-11',
    manufacturer: { country_code: 'USA' },
    ...overrides,
  }
}

export function rocket (overrides: Partial<Rocket> = {}): Rocket {
  return {
    id: '1',
    name: 'Falcon 9',
    description: 'A reusable rocket.',
    imageUrl: 'https://example.com/falcon.jpg',
    costPerLaunch: '$52,000,000.00',
    country: 'USA',
    firstFlight: 'May 11, 2018',
    family: 'Falcon',
    active: true,
    isUserAdded: false,
    ...overrides,
  }
}
