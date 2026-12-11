export interface RocketDetail {
    "id": string,
    "name": string,
    "full_name": string,
    "description": string,
    "manufacturer": {
        "country_code": string
    },
    "maiden_flight": string,
    "launch_cost": string,
    "image_url": string
}