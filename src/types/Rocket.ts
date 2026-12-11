export interface Rocket {
    "id": number,
    "name": string,
    "full_name": string,
    "description": string,
    "launch_cost": string,
    "manufacturer": {
        "country_code": string
    },
    "image_url": string,
    "maiden_flight": string
}