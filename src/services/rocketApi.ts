/**
 * Launch Library 2 (v2.2.0) API client.
 *
 * Docs: https://thespacedevs.com/llapi
 * The `lldev` host is used on purpose: the production host is limited to
 * 15 requests/hour for anonymous users.
 */
import type { Rocket } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'

/** Subset of the v2.2.0 `LauncherConfig` (detailed mode) that the app uses. */
interface LauncherConfigDto {
  id: number
  name: string
  full_name: string | null
  description: string | null
  image_url: string | null
  launch_cost: number | string | null
  maiden_flight: string | null
  family: string | null
  active: boolean | null
  reusable: boolean | null
  manufacturer: {
    name: string
    country_code: string | null
  } | null
}

interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export class ApiError extends Error {
  constructor (message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

function toNullableNumber (value: number | string | null): number | null {
  if (value === null || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function toNullableString (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export function mapLauncherToRocket (dto: LauncherConfigDto): Rocket {
  return {
    id: String(dto.id),
    name: toNullableString(dto.full_name) ?? dto.name,
    description: toNullableString(dto.description),
    imageUrl: toNullableString(dto.image_url),
    launchCost: toNullableNumber(dto.launch_cost),
    countryCode: toNullableString(dto.manufacturer?.country_code),
    firstFlight: toNullableString(dto.maiden_flight),
    family: toNullableString(dto.family),
    active: dto.active ?? null,
    reusable: dto.reusable ?? null,
    isLocal: false,
  }
}

async function request<T> (path: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('Network error. Please check your connection.')
  }

  if (!response.ok) {
    const message = response.status === 404
      ? 'Rocket not found.'
      : response.status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : `Request failed with status ${response.status}.`
    throw new ApiError(message, response.status)
  }

  return response.json() as Promise<T>
}

export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  // `mode=detailed` is required to get `description` and the other detail fields.
  // `limit=20` makes the API return all 13 SpaceX rockets in a single page.
  const query = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })
  const data = await request<PaginatedResponse<LauncherConfigDto>>(
    `/config/launcher/?${query}`,
    signal,
  )
  return data.results.map(mapLauncherToRocket)
}

export async function fetchRocketById (id: string, signal?: AbortSignal): Promise<Rocket> {
  const data = await request<LauncherConfigDto>(
    `/config/launcher/${encodeURIComponent(id)}/`,
    signal,
  )
  return mapLauncherToRocket(data)
}
