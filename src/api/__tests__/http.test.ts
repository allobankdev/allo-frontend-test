import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, getJson, isAbortError, toErrorMessage } from '../http'
import { jsonResponse } from '@/test/helpers'

function mockFetch(implementation: () => Promise<Response>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(implementation)
}

async function errorOf(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => {
      throw new Error('Expected the promise to reject')
    },
    (error: unknown) => error,
  )
}

describe('getJson', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns the parsed body', async () => {
    mockFetch(async () => jsonResponse({ ok: true }))

    await expect(getJson('/x')).resolves.toEqual({ ok: true })
  })

  it.each([
    [404, 'not-found'],
    [429, 'rate-limit'],
    [500, 'server'],
    [503, 'server'],
  ])('maps HTTP %i to the "%s" error', async (status, kind) => {
    mockFetch(async () => jsonResponse({ detail: 'x' }, status))

    const error = await errorOf(getJson('/x'))

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind, status })
  })

  it('reports a network failure', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })

    await expect(getJson('/x')).rejects.toMatchObject({ kind: 'network' })
  })

  it('reports a body that is not JSON', async () => {
    mockFetch(async () => new Response('<html>', { status: 200 }))

    await expect(getJson('/x')).rejects.toMatchObject({ kind: 'invalid-response' })
  })

  it('re-throws an abort untouched, so callers can ignore it', async () => {
    mockFetch(async () => {
      throw new DOMException('Aborted', 'AbortError')
    })

    const error = await errorOf(getJson('/x'))

    expect(isAbortError(error)).toBe(true)
  })
})

describe('toErrorMessage', () => {
  it('explains the rate limit in plain words', () => {
    expect(toErrorMessage(new ApiError('rate-limit'))).toMatch(/too many requests/i)
  })

  it('has a generic message for unknown errors', () => {
    expect(toErrorMessage(new Error('boom'))).toMatch(/problem/i)
  })
})
