
import api from './api'
import type { Rocket, RocketApiResponse } from '@/types/rocket'

export const rocketService = {
  async getRockets(): Promise<RocketApiResponse> {
    const response = await api.get<RocketApiResponse>(
      '/config/launcher/',
      {
        params: {
          manufacturer__name: 'SpaceX',
          mode: 'detailed',
          limit: 20,
        },
      },
    )

    return response.data
  },

  async getRocketById(id: number): Promise<Rocket> {
    const response = await api.get<Rocket>(
      `/config/launcher/${id}/`,
    )

    return response.data
  },
}
