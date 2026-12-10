import { afterEach, describe, expect, it, vi } from 'vitest'
import { getRockets } from '@/services/rocketService'
import { launcherListFixture } from '@/services/__fixtures__/launchers.fixture'

function jsonResponse (data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  } as Response
}

function pageOf (start: number, end: number, next: string | null) {
  return {
    count: launcherListFixture.count,
    next,
    previous: null,
    results: launcherListFixture.results.slice(start, end),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('rocketService pagination', () => {
  it('follows the next URL and merges every page', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(pageOf(0, 10, 'https://lldev.thespacedevs.com/2.2.0/config/launcher/?limit=10&offset=10')))
      .mockResolvedValueOnce(jsonResponse(pageOf(10, 13, null)))

    vi.stubGlobal('fetch', fetchMock)

    const rockets = await getRockets()

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(rockets).toHaveLength(13)
    expect(rockets[0]?.id).toBe(133)
    expect(rockets[12]?.id).toBe(999)
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
      'https://lldev.thespacedevs.com/2.2.0/config/launcher/?limit=10&offset=10',
    )
  })

  it('deduplicates launchers that appear on more than one page', async () => {
    const duplicate = launcherListFixture.results[0]!
    const secondPage = {
      ...pageOf(10, 13, null),
      results: [duplicate, ...launcherListFixture.results.slice(10)],
    }
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(pageOf(0, 10, 'https://lldev.thespacedevs.com/2.2.0/config/launcher/?limit=10&offset=10')))
      .mockResolvedValueOnce(jsonResponse(secondPage))

    vi.stubGlobal('fetch', fetchMock)

    const rockets = await getRockets()

    expect(rockets).toHaveLength(13)
    expect(new Set(rockets.map(rocket => rocket.id)).size).toBe(13)
  })

  it('ignores a next URL on another host', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse(pageOf(0, 10, 'https://evil.example.com/config/launcher/?offset=10')),
    )

    vi.stubGlobal('fetch', fetchMock)

    const rockets = await getRockets()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(rockets).toHaveLength(10)
  })

  it('maps HTTP 429 to a readable rate limit error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse({}, 429)))

    await expect(getRockets()).rejects.toThrow(
      'API rate limit exceeded (429). Please wait a moment and click Retry.',
    )
  })
})
