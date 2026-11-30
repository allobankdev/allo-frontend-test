import { http, HttpResponse } from 'msw'
import { DEFAULT_API_BASE_URL } from '@/api/http'
import fixture from '../fixtures/launchers.json'

export const API = import.meta.env.VITE_LL2_BASE_URL || DEFAULT_API_BASE_URL
export const launchersFixture = fixture

/** Default happy path handlers, backed by the live captured fixture. */
export const handlers = [
  // happy-dom's fetch sends CORS preflights that real browsers skip for these simple GETs.
  http.options(`${API}/*`, () => new HttpResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    },
  })),
  http.get(`${API}/config/launcher/`, () => HttpResponse.json(fixture)),
  http.get(`${API}/config/launcher/:id/`, ({ params }) => {
    const match = fixture.results.find(item => String(item.id) === params.id)
    return match
      ? HttpResponse.json(match)
      : HttpResponse.json({ detail: 'No LauncherConfig matches the given query.' }, { status: 404 })
  }),
]
