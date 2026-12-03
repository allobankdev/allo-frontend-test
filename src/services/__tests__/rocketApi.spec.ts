import { describe, expect, it } from 'vitest'
import { mapLauncherToRocket } from '@/services/rocketApi'
import type { LL2LauncherConfig } from '@/types/rocket'

describe('mapLauncherToRocket', () => {
  it('maps complete Launch Library 2.2.0 payload into normalized Rocket', () => {
    const raw: LL2LauncherConfig = {
      id: 164,
      url: 'https://lldev.thespacedevs.com/2.2.0/config/launcher/164/',
      name: 'Falcon 9',
      full_name: 'Falcon 9 Block 5',
      description: 'Reusable orbital rocket.',
      family: 'Falcon',
      variant: 'Block 5',
      active: true,
      reusable: true,
      image_url: 'https://example.com/falcon9.jpg',
      launch_cost: '52000000',
      maiden_flight: '2018-05-11',
      manufacturer: {
        id: 121,
        name: 'SpaceX',
        country_code: 'USA',
      },
      length: 70,
      diameter: 3.65,
      launch_mass: 549,
      total_launch_count: 650,
      info_url: 'https://www.spacex.com/vehicles/falcon-9/',
      wiki_url: 'https://en.wikipedia.org/wiki/Falcon_9',
    }

    const rocket = mapLauncherToRocket(raw)

    expect(rocket).toMatchObject({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'Reusable orbital rocket.',
      imageUrl: 'https://example.com/falcon9.jpg',
      launchCost: 52000000,
      country: 'USA',
      firstFlight: '2018-05-11',
      family: 'Falcon',
      active: true,
      reusable: true,
      isCustom: false,
    })
  })

  it('handles missing optional fields gracefully without throwing', () => {
    const raw: LL2LauncherConfig = {
      id: 522,
      url: 'https://lldev.thespacedevs.com/2.2.0/config/launcher/522/',
      name: 'Starship V3',
      full_name: null,
      description: null,
      family: null,
      variant: null,
      active: null,
      reusable: null,
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      manufacturer: null,
    }

    const rocket = mapLauncherToRocket(raw)

    expect(rocket).toMatchObject({
      id: '522',
      name: 'Starship V3',
      description: null,
      imageUrl: null,
      launchCost: null,
      country: null,
      firstFlight: null,
      family: null,
      active: null,
      isCustom: false,
    })
  })
})
