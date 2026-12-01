import { API_BASE_URL } from '@/shared/config'

const REQUEST_TIMEOUT_MS = 15_000

export class ApiError extends Error {
  /** HTTP status, or null when no response was received (offline, timeout). */
  readonly status: number | null

  constructor (message: string, status: number | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function messageForStatus (status: number): string {
  if (status === 404) {
    return 'We could not find what you asked for.'
  }
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }
  if (status >= 500) {
    return 'The rocket service is having trouble. Please try again in a moment.'
  }
  return `The request failed (HTTP ${status}).`
}

function isTimeout (cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === 'TimeoutError'
}

/** The only place that calls fetch. Turns every failure into an ApiError with a message fit for the UI. */
export async function getJson<T> (path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (cause) {
    throw new ApiError(
      isTimeout(cause)
        ? 'The request took too long. Please try again.'
        : 'Could not reach the server. Check your connection and try again.',
      null,
    )
  }

  if (!response.ok) {
    throw new ApiError(messageForStatus(response.status), response.status)
  }

  try {
    return await response.json() as T
  } catch {
    throw new ApiError('The server sent a response we could not read.', response.status)
  }
}

export function errorMessageOf (error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something unexpected went wrong. Please try again.'
}
