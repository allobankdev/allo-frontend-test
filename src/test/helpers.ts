import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createVuetify } from 'vuetify'
import type { Component } from 'vue'
import type { Rocket } from '@/types/rocket'
import fixture from './fixtures/launchers.json'
import type { LauncherConfigDto, PaginatedDto } from '@/api/types'

/** A real API page, captured from the live `lldev` host. */
export const launchersPage = fixture as PaginatedDto<LauncherConfigDto>

export function makeRocket(overrides: Partial<Rocket> = {}): Rocket {
  return {
    id: '164',
    source: 'api',
    name: 'Falcon 9 Block 5',
    description: 'A reusable two-stage rocket.',
    imageUrl: 'https://example.com/falcon9.jpg',
    costPerLaunch: 52_000_000,
    countryCode: 'USA',
    firstFlight: '2018-05-11',
    family: 'Falcon',
    active: true,
    reusable: true,
    ...overrides,
  }
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function createTestRouter() {
  const page = { render: () => null }
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: page },
      { path: '/rockets/:id', component: page },
    ],
  })
}

/** Mounts a component with Vuetify, a fresh Pinia and an in-memory router. */
export function mountWithPlugins<T extends Component>(
  component: T,
  options: ComponentMountingOptions<T> = {} as ComponentMountingOptions<T>,
) {
  const pinia = createPinia()
  setActivePinia(pinia)
  return mount(component, {
    ...options,
    global: {
      ...options.global,
      plugins: [createVuetify(), pinia, createTestRouter(), ...(options.global?.plugins ?? [])],
    },
  } as ComponentMountingOptions<T>)
}
