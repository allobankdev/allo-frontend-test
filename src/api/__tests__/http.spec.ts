import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, buildUrl, request } from '@/api/http'

function mockFetch (impl: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(impl))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('buildUrl', () => {
  it('joins the base URL, path and query', () => {
    const url = buildUrl('/config/launcher/', { mode: 'detailed', limit: 20 })
    expect(url).toBe('https://lldev.thespacedevs.com/2.2.0/config/launcher/?mode=detailed&limit=20')
  })
})

describe('request', () => {
  it('returns parsed JSON', async () => {
    mockFetch(async () => new Response(JSON.stringify({ ok: 1 }), { status: 200 }))
    await expect(request('/x/')).resolves.toEqual({ ok: 1 })
  })

  it.each([
    [404, 'not-found'],
    [429, 'rate-limited'],
    [500, 'http'],
  ])('maps status %i to "%s"', async (status, kind) => {
    mockFetch(async () => new Response('', { status }))
    await expect(request('/x/')).rejects.toMatchObject({ kind, status })
  })

  it('reports network failures', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    const error: unknown = await request('/x/').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).kind).toBe('network')
  })

  it('reports aborted requests', async () => {
    mockFetch(async () => {
      throw new DOMException('aborted', 'AbortError')
    })
    await expect(request('/x/')).rejects.toMatchObject({ kind: 'aborted' })
  })
})
