import apiClient from "../api/axios"
import { type PaginatedResponse } from "../types/PaginatedResponse"
import { type Rocket } from "../types/Rocket"

export async function getAllRockets(): Promise<PaginatedResponse<Rocket>> {
  const response = await apiClient.get<PaginatedResponse<Rocket>>('/?manufacturer__name=SpaceX&mode=detailed&limit=20')
  return response.data
}