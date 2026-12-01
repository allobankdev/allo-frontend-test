import type { Rocket } from '../types'
import { FALLBACK } from '../utils/fallbacks'

/** Temporary sample data so the screens can be built before the API is connected. */
export const SAMPLE_ROCKETS: Rocket[] = [
  {
    id: '164',
    name: 'Falcon 9 Block 5',
    description: 'The Block 5 variant of the Falcon 9 is designed to be reused many times.',
    imageUrl: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_image_20190222030438.jpeg',
    costPerLaunch: '$52,000,000.00',
    country: 'USA',
    firstFlight: 'May 11, 2018',
    family: 'Falcon',
    active: true,
    isUserAdded: false,
  },
  {
    id: '133',
    name: 'Falcon 1',
    description: 'The first launch vehicle developed and manufactured by SpaceX.',
    imageUrl: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_image_20190222030438.jpeg',
    costPerLaunch: '$7,000,000.00',
    country: 'USA',
    firstFlight: 'Mar 24, 2006',
    family: 'Falcon',
    active: false,
    isUserAdded: false,
  },
  {
    id: '522',
    name: 'Starship V3',
    description: 'Third development version of the Starship reusable two-stage super heavy-lift launch vehicle.',
    imageUrl: FALLBACK.image,
    costPerLaunch: FALLBACK.notAvailable,
    country: 'USA',
    firstFlight: 'May 22, 2026',
    family: 'Starship',
    active: true,
    isUserAdded: false,
  },
]

export function findSampleRocket (id: string): Rocket | undefined {
  return SAMPLE_ROCKETS.find(rocket => rocket.id === id)
}
