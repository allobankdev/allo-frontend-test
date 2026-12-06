export interface RocketManufacturer {
  name: string | null;
  country_code: string | null;
}

export interface Rocket {
  id: number | string;
  name: string;
  full_name: string;
  description: string | null;
  image_url: string | null;
  launch_cost: number | null;
  maiden_flight: string | null;

  manufacturer: RocketManufacturer | null;

  isLocal?: boolean;
}

export interface RocketApiResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Rocket[];
}

export interface RocketFormData {
  name: string;
  description: string;
  image_url: string;
  launch_cost: number | null;
  country_code: string;
  maiden_flight: string;
}
