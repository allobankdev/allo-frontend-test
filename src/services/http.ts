const TIMEOUT_MS = 15000

export class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) {
      const msg = res.status === 429
        ? 'Too many requests, please try again in a while'
        : `Server responded with ${res.status}`
      throw new ApiError(msg, res.status)
    }
    return (await res.json()) as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request took too long')
    }
    throw new ApiError('Cannot reach the server')
  } finally {
    clearTimeout(timer)
  }
}