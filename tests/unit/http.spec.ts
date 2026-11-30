// @vitest-environment node
// The HTTP layer is DOM free; Node fetch gives faithful AbortSignal / timeout semantics.
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import {
  buildUrl,
  DataShapeError,
  ERROR_MESSAGES,
  HttpError,
  httpGet,
  isClientError,
  isNotFoundError,
  NetworkError,
  toUserMessage,
} from '@/api/http'
import { getRocket, getRockets } from '@/api/rockets.api'
import { shouldRetry } from '@/plugins/query'
import { API } from '../msw/handlers'
import { server } from '../msw/server'

describe('buildUrl', () => {
  it('joins base, path and query, skipping nullish params', () => {
    expect(buildUrl('/config/launcher/', { limit: 20, mode: 'detailed', q: undefined }, 'https://x.test/2.2.0'))
      .toBe('https://x.test/2.2.0/config/launcher/?limit=20&mode=detailed')
  })
})

describe('rockets api', () => {
  it('fetches the list with the required query params', async () => {
    let seen: URL | undefined
    server.use(http.get(`${API}/config/launcher/`, async ({ request }) => {
      seen = new URL(request.url)
      return HttpResponse.json({ count: 0, next: null, previous: null, results: [] })
    }))
    await getRockets()
    expect(seen?.searchParams.get('manufacturer__name')).toBe('SpaceX')
    expect(seen?.searchParams.get('mode')).toBe('detailed')
    expect(seen?.searchParams.get('limit')).toBe('20')
  })

  it('returns all fixture rockets', async () => {
    const rockets = await getRockets()
    expect(rockets).toHaveLength(13)
  })

  it('fetches one rocket and coerces numeric cost', async () => {
    server.use(http.get(`${API}/config/launcher/:id/`, () =>
      HttpResponse.json({ id: 164, name: 'Falcon 9', launch_cost: 52_000_000 })))
    const rocket = await getRocket('164')
    expect(rocket.launch_cost).toBe(52_000_000)
  })

  it('throws a 404 HttpError for unknown rockets', async () => {
    const error = await getRocket('999999').catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(HttpError)
    expect(isNotFoundError(error)).toBe(true)
  })

  it('throws DataShapeError when the payload is not a launcher list', async () => {
    server.use(http.get(`${API}/config/launcher/`, () => HttpResponse.json({ results: 'nope' })))
    const error = await getRockets().catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(DataShapeError)
    expect(toUserMessage(error)).toBe(ERROR_MESSAGES.data)
  })
})

describe('httpGet errors', () => {
  it('maps 429 to the rate limit message', async () => {
    server.use(http.get(`${API}/limited`, () =>
      HttpResponse.json({ detail: 'Request was throttled.' }, { status: 429 })))
    const error = await httpGet('/limited').catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(HttpError)
    expect((error as HttpError).status).toBe(429)
    expect((error as HttpError).message).toBe('The rocket API is rate limited right now. Try again in a minute.')
    expect((error as HttpError).body).toEqual({ detail: 'Request was throttled.' })
  })

  it('maps 5xx to a server message', async () => {
    server.use(http.get(`${API}/boom`, () => new HttpResponse('oops', { status: 503 })))
    const error = await httpGet('/boom').catch((error_: unknown) => error_)
    expect(toUserMessage(error)).toBe(ERROR_MESSAGES.server)
    expect((error as HttpError).body).toBe('oops')
  })

  it('wraps network failures in NetworkError with a friendly message', async () => {
    server.use(http.get(`${API}/offline`, () => HttpResponse.error()))
    const error = await httpGet('/offline').catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(NetworkError)
    expect(toUserMessage(error)).toBe(ERROR_MESSAGES.network)
  })

  it('reports timeouts', async () => {
    server.use(http.get(`${API}/slow`, () => new Promise<Response>(() => {})))
    const error = await httpGet('/slow', { timeoutMs: 20 }).catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(NetworkError)
    expect((error as NetworkError).timedOut).toBe(true)
    expect(toUserMessage(error)).toBe(ERROR_MESSAGES.timeout)
  })

  it('rethrows caller aborts untouched', async () => {
    server.use(http.get(`${API}/slow`, () => new Promise<Response>(() => {})))
    const controller = new AbortController()
    const pending = httpGet('/slow', { signal: controller.signal })
    controller.abort()
    const error = await pending.catch((error_: unknown) => error_)
    expect(error).toBeInstanceOf(DOMException)
    expect((error as DOMException).name).toBe('AbortError')
  })

  it('gives a generic message for unknown errors', () => {
    expect(toUserMessage(new Error('internal'))).toBe(ERROR_MESSAGES.unknown)
  })
})

describe('retry policy', () => {
  it('never retries 4xx', () => {
    expect(isClientError(new HttpError(429, 'x'))).toBe(true)
    expect(shouldRetry(0, new HttpError(404, 'x'))).toBe(false)
    expect(shouldRetry(0, new HttpError(429, 'x'))).toBe(false)
  })

  it('retries other failures at most twice', () => {
    expect(shouldRetry(0, new HttpError(500, 'x'))).toBe(true)
    expect(shouldRetry(1, new NetworkError())).toBe(true)
    expect(shouldRetry(2, new NetworkError())).toBe(false)
  })
})
