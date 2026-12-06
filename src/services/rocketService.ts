import type { Rocket, RocketApiResponse } from '@/types/rocket';

const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0';

const ROCKET_LIST_ENDPOINT =
  `${API_BASE_URL}/config/launcher/`;

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<T>;
}

async function getRockets(): Promise<Rocket[]> {
  const url = new URL(ROCKET_LIST_ENDPOINT);

  url.searchParams.set('manufacturer__name', 'SpaceX');
  url.searchParams.set('mode', 'detailed');
  url.searchParams.set('limit', '20');

  const response = await fetch(url.toString());

  const data = await handleResponse<RocketApiResponse>(response);

  return data.results;
}

export const rocketService = {
  getRockets,
};
