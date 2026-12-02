import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, errorMessageOf, getJson } from '../http'

function respond (body: unknown, init: ResponseInit = { status: 200 }): Response {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), init)
}

describe('getJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON for a successful response and calls the configured host', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respond({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getJson('/2.2.0/x/')).resolves.toEqual({ ok: true })
    expect(fetchMock.mock.calls[0][0]).toBe('https://lldev.thespacedevs.com/2.2.0/x/')
  })

  it.each([
    [404, 'We could not find what you asked for.'],
    [429, 'Too many requests. Please wait a moment and try again.'],
    [503, 'The rocket service is having trouble. Please try again in a moment.'],
    [400, 'The request failed (HTTP 400).'],
  ])('maps HTTP %s to a friendly ApiError', async (status, message) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond('{}', { status })))

    await expect(getJson('/x')).rejects.toMatchObject({ name: 'ApiError', status, message })
  })

  it('reports a network failure without a status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(getJson('/x')).rejects.toMatchObject({
      status: null,
      message: 'Could not reach the server. Check your connection and try again.',
    })
  })

  it('reports a timeout separately', async () => {
    vi.useFakeTimers()

    vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => new Promise((_, reject) => {
      init.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
    })))

    const result = expect(getJson('/x')).rejects.toMatchObject({ message: 'The request took too long. Please try again.' })
    await vi.advanceTimersByTimeAsync(15_001)
    await result
    vi.useRealTimers()
  })

  it('reports a body that is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond('<html>', { status: 200 })))

    await expect(getJson('/x')).rejects.toMatchObject({ message: 'The server sent a response we could not read.' })
  })
})

describe('errorMessageOf', () => {
  it('returns the ApiError message and a generic one for anything else', () => {
    expect(errorMessageOf(new ApiError('Nope.', 500))).toBe('Nope.')
    expect(errorMessageOf(new Error('secret detail'))).toBe('Something unexpected went wrong. Please try again.')
  })

  it('rethrows the abort itself when the caller cancelled, so it is not shown as a network error', async () => {
    const controller = new AbortController()
    const abort = new DOMException('aborted', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => {
      controller.abort()
      throw abort
    }))

    await expect(getJson('/x', controller.signal)).rejects.toBe(abort)
  })
})
