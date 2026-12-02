export interface RocketManufacturer {
  country_code: string;
}

export interface Rocket {
  id: number | string;
  full_name: string;
  description: string;
  image_url: string | null;
  launch_cost: string | number | null;
  maiden_flight: string | null;
  manufacturer: RocketManufacturer;
}

export interface RocketListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Rocket[];
}
