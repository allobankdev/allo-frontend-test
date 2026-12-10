import type { LauncherListResponseDto, RawLauncherDto } from '@/types/rocket'

/**
 * Satu-satunya tempat host API. `lldev` menyajikan dataset yang sama dengan
 * kuota development yang jauh lebih longgar daripada host produksi.
 */
export const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'

const LIST_PATH = '/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=10'
const REQUEST_TIMEOUT_MS = 15_000
const MOCK_DELAY_MS = 400
/** Batas aman agar `next` yang aneh tidak membuat loop request tanpa akhir. */
const MAX_PAGES = 5

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true'

export class RocketServiceError extends Error {
  constructor (message: string) {
    super(message)
    this.name = 'RocketServiceError'
  }
}

function describeStatus (status: number): string {
  if (status === 429) return 'API rate limit exceeded (429). Please wait a moment and click Retry.'
  if (status === 404) return 'Rocket data was not found on the server (404).'
  if (status >= 500) return 'Launch Library upstream server error. Please click Retry to try again.'
  return `Request failed with status ${status}. Please click Retry to try again.`
}

async function requestJson<T> (path: string): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) throw new RocketServiceError(describeStatus(response.status))

    return await response.json() as T
  }
  catch (error) {
    if (error instanceof RocketServiceError) throw error
    throw new RocketServiceError(
      'Unable to connect to the server. Check your internet connection and click Retry.',
    )
  }
  finally {
    clearTimeout(timeout)
  }
}

/** Ubah URL `next` menjadi path relatif terhadap API_BASE_URL, hanya jika hostnya sama. */
function toSafeNextPath (next: string | null): string | null {
  if (!next) return null

  try {
    const base = new URL(API_BASE_URL)
    const nextUrl = new URL(next)

    if (nextUrl.hostname !== base.hostname) return null

    let path = `${nextUrl.pathname}${nextUrl.search}`
    // URL `next` dari API sudah memuat prefix versi (`/2.2.0/...`).
    if (path.startsWith(`${base.pathname}/`)) {
      path = path.slice(base.pathname.length)
    }

    return path
  }
  catch {
    return null
  }
}

async function loadMockFixture () {
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY_MS))
  return import('./__fixtures__/launchers.fixture')
}

/**
 * Mengambil semua halaman (limit=10 + ikuti `next`) dan mengembalikan raw DTO.
 * Untuk 13 roket SpaceX ini berarti 2 request per sesi.
 */
export async function getRockets (): Promise<RawLauncherDto[]> {
  if (USE_MOCK_API) {
    const { launcherListFixture } = await loadMockFixture()
    return launcherListFixture.results
  }

  const collected: RawLauncherDto[] = []
  const seen = new Set<number>()
  let nextPath: string | null = LIST_PATH
  let pageCount = 0

  while (nextPath && pageCount < MAX_PAGES) {
    const page = await requestJson<LauncherListResponseDto>(nextPath)

    for (const launcher of page.results ?? []) {
      if (seen.has(launcher.id)) continue
      seen.add(launcher.id)
      collected.push(launcher)
    }

    nextPath = toSafeNextPath(page.next)
    pageCount += 1
  }

  return collected
}

/** Fallback untuk direct URL / hard refresh, bukan untuk navigasi dari list. */
export async function getRocketById (id: string): Promise<RawLauncherDto> {
  if (USE_MOCK_API) {
    const { findFixtureLauncher } = await loadMockFixture()
    const launcher = findFixtureLauncher(id)
    if (!launcher) throw new RocketServiceError(describeStatus(404))
    return launcher
  }

  return requestJson<RawLauncherDto>(`/config/launcher/${encodeURIComponent(id)}/`)
}
