import type { Rocket } from "@/types/rocket"

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'https://lldev.thespacedevs.com/2.2.0').replace(/\/+$/, '')

interface LauncherConfigDto {
  id: number
  fullname?: string | null
  name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | null
  maiden_flight?: string | null
  manufacturer?: { country_code?: string | null } | null
}

interface PaginatedDto<T> {
  count: number
  next: string | null
  results: T[]
}

export class ApiError extends Error {
  constructor (message: string, public readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

function emptyToNull (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function parseCost (value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const cost = Number(value)
  return Number.isFinite(cost) ? cost : null
}

export function mapLauncherToRocket (dto: LauncherConfigDto) : Rocket {
  return {
    id: String(dto.id),
    name: emptyToNull(dto.fullname) ?? emptyToNull(dto.name) ?? 'Unnamed Rocket',
    description: emptyToNull(dto.description),
    imageUrl: emptyToNull(dto.image_url),
    launchCost: parseCost(dto.launch_cost),
    country: emptyToNull (dto.manufacturer?.country_code),
    firstFlight: emptyToNull(dto.maiden_flight),
    isCustom: false
  }
}

async function request<T> (path: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error 
    throw new ApiError('Unable to reach the server. Please check your connection.')
  }

  if (!response.ok) {
    const message: Record<number, string> = {
      404: 'Rocket not found',
      429: 'Too many request. Please wait a moment and try again',
    }
    throw new ApiError(
      message[response.status] ?? `Request failed with status ${response.status}`,
      response.status,
    )
  }

  return response.json() as Promise<T>
}

export async function fetchSpaceXRockets (signal?: AbortSignal) : Promise<Rocket[]> {
  const query = new URLSearchParams({
    manufacturer_name: 'SpaceX',
    mode: 'detailed',
    limit: '20'
  })
  const data = await request<PaginatedDto<LauncherConfigDto>>(`/config/launcher/?${query}`, signal)
  return data.results.map(mapLauncherToRocket)
}

export async function fetchRocketById (id: string, signal?: AbortSignal): Promise<Rocket> {
  const data = await request<LauncherConfigDto>(`/config/launcher/${encodeURIComponent(id)}/`, signal)
  return mapLauncherToRocket(data)
}
