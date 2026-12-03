export interface RocketManufacturer {
  id?: number;
  name: string;
  country_code: string | null;
}

export interface Rocket {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  image_url: string | null;
  launch_cost: number | null;
  maiden_flight: string | null;
  active: boolean;
  manufacturer: RocketManufacturer | null;
  isLocal?: boolean;
}

export interface RocketListResponse {
  count: number;
  results: Rocket[];
}

export interface CreateRocketPayload {
  full_name: string;
  description: string;
  image_url: string;
  launch_cost: number | null;
  country_code: string;
  maiden_flight: string;
  active: boolean;
}
