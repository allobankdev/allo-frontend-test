import apiClient from "../api/axios"
import { type Rocket } from "../types/Rocket"

export async function getRocketById(id: number): Promise<Rocket> {
  const response = await apiClient.get<Rocket>(`/${id}`)
  return response.data
}