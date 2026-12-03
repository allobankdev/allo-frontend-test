/**
 * api/http.ts
 *
 * Thin fetch wrapper: JSON parsing, a request timeout, and one error type
 * (ApiError) with a message that is safe to show to the user.
 */

const DEFAULT_TIMEOUT_MS = 15_000

export class ApiError extends Error {
  constructor (
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }

  get isNotFound (): boolean {
    return this.status === 404
  }
}

export interface RequestOptions {
  /** Abort the request, e.g. when the component that started it unmounts. */
  signal?: AbortSignal
  timeoutMs?: number
}

export function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export async function getJson<T> (url: string, options: RequestOptions = {}): Promise<T> {
  // One controller aborts the fetch on either a timeout or the caller's signal.
  // (Done by hand: AbortSignal.any is missing in some browsers still in use.)
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS)
  const forwardAbort = () => controller.abort()
  if (options.signal?.aborted) controller.abort()
  options.signal?.addEventListener('abort', forwardAbort, { once: true })

  let response: Response
  try {
    response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
  } catch {
    // The caller cancelled on purpose: let them see it as an abort, not a failure.
    if (options.signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError')
    if (timedOut) throw new ApiError('The request timed out. Please try again.')
    throw new ApiError('Could not reach the server. Check your internet connection and try again.')
  } finally {
    clearTimeout(timer)
    options.signal?.removeEventListener('abort', forwardAbort)
  }

  if (!response.ok) {
    throw new ApiError(messageForStatus(response.status), response.status)
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('The server sent a response that could not be read.', response.status)
  }
}

function messageForStatus (status: number): string {
  if (status === 404) return 'This rocket could not be found.'
  if (status === 429) return 'Too many requests: the API rate limit was reached. Please wait a moment and try again.'
  if (status >= 500) return `The rocket service is having problems (error ${status}). Please try again.`
  return `The request failed (error ${status}).`
}

export function toErrorMessage (error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Something went wrong. Please try again.'
}
