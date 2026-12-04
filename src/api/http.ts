/**
 * api/http.ts
 *
 * A small `fetch` wrapper: it adds the base URL, parses JSON and turns every
 * failure into an `ApiError`, so callers can tell a 404 from a 429 from a
 * network problem.
 */

import { API_BASE_URL } from '@/config'

export type ApiErrorKind = 'not-found' | 'rate-limited' | 'http' | 'network' | 'aborted'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | null

  constructor (kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

export interface RequestOptions {
  query?: Record<string, string | number | boolean>
  signal?: AbortSignal
}

export function buildUrl (path: string, query: RequestOptions['query'] = {}): string {
  const base = API_BASE_URL.replace(/\/+$/, '')
  const url = new URL(`${base}/${path.replace(/^\/+/, '')}`)
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

function errorFromStatus (status: number): ApiError {
  if (status === 404) return new ApiError('not-found', 'The requested resource was not found.', status)
  if (status === 429) return new ApiError('rate-limited', 'Too many requests. Please wait a moment and try again.', status)
  return new ApiError('http', `The server responded with an error (${status}).`, status)
}

export async function request<T> (path: string, { query, signal }: RequestOptions = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('aborted', 'The request was cancelled.')
    }
    throw new ApiError('network', 'Could not reach the server. Check your connection and try again.')
  }

  if (!response.ok) throw errorFromStatus(response.status)

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('http', 'The server sent a response that could not be read.', response.status)
  }
}

/** A user-facing message for any thrown value. */
export function toErrorMessage (error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Something went wrong. Please try again.'
}
