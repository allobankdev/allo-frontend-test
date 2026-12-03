export interface LL2ListResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface LL2Agency {
  id: number
  url: string
  name: string
  featured: boolean
  type: string                      
  country_code: string
  abbrev: string
  description: string
  administrator: string | null
  founding_year: string | null      
  launchers: string
  spacecraft: string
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

export interface LL2Program {
  id: number
  url: string
  name: string
  description: string
  agencies: Pick<LL2Agency, 'id' | 'url' | 'name' | 'type'>[]
  image_url: string | null
  start_date: string                
  end_date: string | null
  info_url: string | null
  wiki_url: string | null
  mission_patches: unknown[]
  type: { id: number; name: string }
}

export interface LL2Launcher {
  id: number
  url: string
  name: string                      
  full_name: string                 
  active: boolean
  reusable: boolean
  description: string | null
  family: string
  variant: string
  alias: string
  manufacturer: LL2Agency
  program: LL2Program[]
  min_stage: number
  max_stage: number
  length: number | null             
  diameter: number | null           
  maiden_flight: string | null      
  launch_cost: string | null        
  launch_mass: number | null
  leo_capacity: number | null
  gto_capacity: number | null
  to_thrust: number | null
  apogee: number | null
  vehicle_range: number | null
  image_url: string | null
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