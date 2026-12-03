/**
 * api/http.ts
 *
 * A small `fetch` wrapper. It turns every failure into an `ApiError`
 * with a `kind`, so the UI can show a message that fits the problem.
 */

export type ApiErrorKind = 'network' | 'not-found' | 'rate-limit' | 'server' | 'invalid-response'

const MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Could not reach the rocket service. Check your connection and try again.',
  'not-found': 'This rocket does not exist.',
  'rate-limit': 'The rocket service received too many requests. Wait a minute, then try again.',
  server: 'The rocket service had a problem. Please try again.',
  'invalid-response': 'The rocket service sent data the app could not read. Please try again.',
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | null

  constructor(kind: ApiErrorKind, status: number | null = null) {
    super(MESSAGES[kind])
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 404) return 'not-found'
  if (status === 429) return 'rate-limit'
  return 'server'
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function toErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : MESSAGES.server
}

/**
 * GETs a URL and parses the JSON body.
 * Throws `ApiError` on network errors, non-2xx responses and invalid JSON.
 * Re-throws abort errors untouched so callers can ignore them.
 */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError('network')
  }

  if (!response.ok) throw new ApiError(kindFromStatus(response.status), response.status)

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('invalid-response', response.status)
  }
}
