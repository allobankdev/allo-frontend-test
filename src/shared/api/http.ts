import { API_BASE_URL } from '@/shared/config'

const REQUEST_TIMEOUT_MS = 15_000

export class ApiError extends Error {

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

function withTimeout (caller?: AbortSignal): { signal: AbortSignal, dispose: () => void, timedOut: () => boolean } {
  const controller = new AbortController()
  let expired = false
  const timer = setTimeout(() => {
    expired = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const onCallerAbort = () => controller.abort()
  if (caller?.aborted) {
    controller.abort()
  } else {
    caller?.addEventListener('abort', onCallerAbort, { once: true })
  }
  return {
    signal: controller.signal,
    timedOut: () => expired,
    dispose: () => {
      clearTimeout(timer)
      caller?.removeEventListener('abort', onCallerAbort)
    },
  }
}

export async function getJson<T> (path: string, signal?: AbortSignal): Promise<T> {
  const request = withTimeout(signal)
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal: request.signal,
    })
  } catch (cause) {

    if (signal?.aborted) {
      throw cause
    }
    throw new ApiError(
      request.timedOut()
        ? 'The request took too long. Please try again.'
        : 'Could not reach the server. Check your connection and try again.',
      null,
    )
  } finally {
    request.dispose()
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
