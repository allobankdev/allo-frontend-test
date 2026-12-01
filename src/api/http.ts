/**
 * Minimal fetch wrapper for the Launch Library 2 API.
 *
 * - Base URL from VITE_LL2_BASE_URL (defaults to the lldev host)
 * - AbortSignal passthrough (TanStack Query cancels via its own signal)
 * - Request timeout
 * - Typed errors with friendly, user facing messages
 */
import { safeParse } from 'zod/mini'
import type { $ZodType, output } from 'zod/v4/core'

export const DEFAULT_API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'

export const API_BASE_URL: string = (import.meta.env.VITE_LL2_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '')

export const DEFAULT_TIMEOUT_MS = 15_000

export const ERROR_MESSAGES = {
  rateLimited: 'The rocket API is rate limited right now. Try again in a minute.',
  notFound: 'We could not find that rocket.',
  server: 'The rocket API is having trouble right now. Please try again.',
  client: 'The request could not be completed.',
  network: 'Could not reach the rocket API. Check your connection and try again.',
  timeout: 'The rocket API took too long to respond. Please try again.',
  data: 'The rocket API sent data we could not read.',
  unknown: 'Something went wrong. Please try again.',
} as const

/** Non 2xx HTTP response. `status` is the HTTP status code. */
export class HttpError extends Error {
  override readonly name = 'HttpError'
  readonly status: number
  readonly url: string
  readonly body: unknown

  constructor (status: number, url: string, body?: unknown, message = messageForStatus(status)) {
    super(message)
    this.status = status
    this.url = url
    this.body = body
  }
}

/** Request never got a response (offline, DNS, CORS, timeout). */
export class NetworkError extends Error {
  override readonly name = 'NetworkError'
  readonly timedOut: boolean

  constructor (message: string = ERROR_MESSAGES.network, options?: { cause?: unknown, timedOut?: boolean }) {
    super(message, { cause: options?.cause })
    this.timedOut = options?.timedOut ?? false
  }
}

/** Response body did not match the expected schema. */
export class DataShapeError extends Error {
  override readonly name = 'DataShapeError'
  constructor (cause?: unknown) {
    super(ERROR_MESSAGES.data, { cause })
  }
}

export function messageForStatus (status: number): string {
  if (status === 429) return ERROR_MESSAGES.rateLimited
  if (status === 404) return ERROR_MESSAGES.notFound
  if (status >= 500) return ERROR_MESSAGES.server
  return ERROR_MESSAGES.client
}

export function isHttpError (error: unknown, status?: number): error is HttpError {
  return error instanceof HttpError && (status === undefined || error.status === status)
}

export function isNotFoundError (error: unknown): error is HttpError {
  return isHttpError(error, 404)
}

/** 4xx responses are deterministic, retrying them only burns rate limit. */
export function isClientError (error: unknown): error is HttpError {
  return error instanceof HttpError && error.status >= 400 && error.status < 500
}

export function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/** Friendly message for any thrown value, safe to render in the UI. */
export function toUserMessage (error: unknown): string {
  if (error instanceof HttpError || error instanceof NetworkError || error instanceof DataShapeError) {
    return error.message
  }
  return ERROR_MESSAGES.unknown
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>

export interface RequestOptions {
  signal?: AbortSignal
  query?: QueryParams
  timeoutMs?: number
  /** Override base URL (tests). */
  baseUrl?: string
}

export function buildUrl (path: string, query?: QueryParams, baseUrl: string = API_BASE_URL): string {
  const url = new URL(`${baseUrl}/${path.replace(/^\/+/, '')}`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

async function readBody (response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

/**
 * GET a JSON resource. Throws HttpError, NetworkError, or the caller's
 * AbortError (rethrown untouched so TanStack Query can treat it as a cancel).
 */
export async function httpGet<T = unknown> (path: string, options: RequestOptions = {}): Promise<T> {
  const { signal, query, timeoutMs = DEFAULT_TIMEOUT_MS, baseUrl } = options
  const url = buildUrl(path, query, baseUrl)
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  let response: Response
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: combined,
    })
  } catch (error) {
    if (signal?.aborted) throw signal.reason ?? error
    if (timeoutSignal.aborted) {
      throw new NetworkError(ERROR_MESSAGES.timeout, { cause: error, timedOut: true })
    }
    throw new NetworkError(ERROR_MESSAGES.network, { cause: error })
  }

  const body = await readBody(response)
  if (!response.ok) throw new HttpError(response.status, url, body)
  return body as T
}

/** GET and validate with a zod schema. Throws DataShapeError on mismatch. */
export async function httpGetParsed<S extends $ZodType> (
  path: string,
  schema: S,
  options?: RequestOptions,
): Promise<output<S>> {
  const data = await httpGet<unknown>(path, options)
  const result = safeParse(schema, data)
  if (!result.success) throw new DataShapeError(result.error)
  return result.data
}
