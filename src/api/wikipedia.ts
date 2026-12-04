/**
 * api/wikipedia.ts
 *
 * Extra photos for the detail gallery. Launch Library has one image per
 * rocket, so the gallery adds the photos of the rocket's Wikipedia article
 * (Wikimedia REST API, which allows browser requests from any origin).
 */

import { ApiError } from './http'
import { toWikiPhotos } from '@/utils/rocketGallery'
import type { RocketPhoto, WikiMediaListDto } from '@/types/photo'

const WIKI_REST_URL = 'https://en.wikipedia.org/api/rest_v1'

export async function getArticlePhotos (article: string, signal?: AbortSignal): Promise<RocketPhoto[]> {
  let response: Response
  try {
    response = await fetch(`${WIKI_REST_URL}/page/media-list/${encodeURIComponent(article)}`, {
      signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (signal?.aborted) throw new ApiError('aborted', 'Request was cancelled.')
    throw new ApiError('network', error instanceof Error ? error.message : 'Network error')
  }
  if (!response.ok) throw new ApiError('http', `Wikipedia responded with ${response.status}`, response.status)
  return toWikiPhotos(await response.json() as WikiMediaListDto)
}
