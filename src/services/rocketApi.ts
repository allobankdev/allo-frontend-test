import type { LauncherConfigDto, LauncherConfigListResponseDto } from '@/types/api'
import type { Rocket } from '@/types/rocket'

const API_BASE_URL = (import.meta.env.VITE_LL2_API_BASE_URL || 'https://lldev.thespacedevs.com/2.2.0/config/launcher').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor (message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function parseLaunchCost (raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') {
    return null
  }
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).replace(/,/g, '').trim())
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

export function normalizeOptionalString (raw: string | null | undefined): string | null {
  if (!raw) {
    return null
  }
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function mapDtoToRocket (dto: LauncherConfigDto): Rocket {
  const fullName = normalizeOptionalString(dto.full_name)
    ?? normalizeOptionalString(dto.name)
    ?? `Rocket #${dto.id}`

  return {
    id: String(dto.id),
    isLocal: false,
    fullName,
    description: dto.description?.trim() ?? '',
    imageUrl: normalizeOptionalString(dto.image_url),
    launchCost: parseLaunchCost(dto.launch_cost),
    countryCode: normalizeOptionalString(dto.manufacturer?.country_code),
    maidenFlight: normalizeOptionalString(dto.maiden_flight),
    active: typeof dto.active === 'boolean' ? dto.active : null,
    reusable: typeof dto.reusable === 'boolean' ? dto.reusable : null,
  }
}

async function fetchJson<T> (url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new ApiError('Unable to reach Launch Library 2 API. Please check your connection and retry.', 0)
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new ApiError('API rate limit reached (HTTP 429). Please wait a moment and retry.', 429)
    }
    if (response.status === 404) {
      throw new ApiError('Rocket not found (HTTP 404).', 404)
    }
    throw new ApiError(`Failed to load rocket data (HTTP ${response.status}).`, response.status)
  }

  return (await response.json()) as T
}

export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const url = `${API_BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  const data = await fetchJson<LauncherConfigListResponseDto>(url, signal)
  return (data.results ?? []).map(mapDtoToRocket)
}

export async function fetchRocketDetail (id: string, signal?: AbortSignal): Promise<Rocket> {
  const url = `${API_BASE_URL}/${encodeURIComponent(id)}/`
  const data = await fetchJson<LauncherConfigDto>(url, signal)
  return mapDtoToRocket(data)
}
