export type Manufacturer = {
    id: number
    name: string
    country_code: string | null
  }

  export type ManufacturerDetail = Manufacturer & {
    url: string
    featured: boolean
    type: string
    abbrev: string
    description: string | null
    administrator: string | null
    founding_year: string | null
    launchers: string | null
    spacecraft: string | null
    launch_library_url: string | null
    total_launch_count: number
    consecutive_successful_launches: number
    successful_launches: number
    failed_launches: number
    pending_launches: number
    consecutive_successful_landings: number
    successful_landings: number
    failed_landings: number
    attempted_landings: number
    info_url: string | null
    wiki_url: string | null
    logo_url: string | null
    image_url: string | null
    nation_url: string | null
  }
  
  export type Rocket = {
    id: number
    full_name: string
    description: string | null
    image_url: string | null
    manufacturer: Manufacturer | null
    launch_cost: string | null
    maiden_flight: string | null
  }

  export type RocketDetail = Rocket & {
    url: string
    name: string
    active: boolean
    reusable: boolean
    family: string | null
    manufacturer: ManufacturerDetail | null
    program: unknown[]
    variant: string | null
    alias: string | null
    min_stage: number | null
    max_stage: number | null
    length: number | null
    diameter: number | null
    launch_mass: number | null
    leo_capacity: number | null
    gto_capacity: number | null
    to_thrust: number | null
    apogee: number | null
    vehicle_range: number | null
    info_url: string | null
    wiki_url: string | null
    total_launch_count: number
    consecutive_successful_launches: number
    successful_launches: number
    failed_launches: number
    pending_launches: number
    attempted_landings: number
    successful_landings: number
    failed_landings: number
    consecutive_successful_landings: number
  }
  
  export type PaginatedResponse<T> = {
    count: number
    next: string | null
    previous: string | null
    results: T[]
  }