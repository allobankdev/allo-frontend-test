import { API_BASE_URL } from '@/config/api'

type QueryParams = Record<string, string | number>

export class ApiError extends Error {
  readonly status: number | null

  constructor (message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function getErrorMessage (error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something unexpected happened. Please try again.'
}

function buildUrl (path: string, params: QueryParams = {}): string {
  const baseUrl = API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`
  const url = new URL(path, baseUrl)

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value))
  }

  return url.toString()
}

function messageForStatus (status: number): string {
  if (status === 404) {
    return 'The requested data could not be found.'
  }

  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }

  if (status >= 500) {
    return 'The server is currently unavailable. Please try again later.'
  }

  return `Request failed with status ${status}.`
}

export async function getJson<T> (path: string, options: { params?: QueryParams, signal?: AbortSignal } = {}): Promise<T> {
  let response: Response

  try {
    response = await fetch(buildUrl(path, options.params), {
      headers: { Accept: 'application/json' },
      signal: options.signal,
    })
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }

    throw new ApiError('Unable to reach the server. Check your connection and try again.')
  }

  if (!response.ok) {
    throw new ApiError(messageForStatus(response.status), response.status)
  }

  return response.json() as Promise<T>
}
