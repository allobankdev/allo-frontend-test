import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchRocketById, fetchRockets } from '../rocketApi'
import { jsonResponse, launchersPage } from '@/test/helpers'

describe('rocketApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('asks for all SpaceX rockets in detailed mode, in one page', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(launchersPage))

    const rockets = await fetchRockets()

    const url = new URL(String(fetchSpy.mock.calls[0][0]))
    expect(url.host).toBe('lldev.thespacedevs.com')
    expect(url.pathname).toBe('/2.2.0/config/launcher/')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      manufacturer__name: 'SpaceX',
      mode: 'detailed',
      limit: '20',
    })
    expect(rockets).toHaveLength(13)
  })

  it('fails when the list response has no results array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ detail: 'odd' }))

    await expect(fetchRockets()).rejects.toMatchObject({ kind: 'invalid-response' })
  })

  it('loads one rocket by id', async () => {
    const dto = launchersPage.results[0]
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(dto))

    const rocket = await fetchRocketById(String(dto.id))

    expect(String(fetchSpy.mock.calls[0][0])).toMatch(/\/config\/launcher\/133\/$/)
    expect(rocket.id).toBe('133')
  })
})
