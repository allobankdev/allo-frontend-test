/**
 * utils/rocketGallery.ts
 *
 * Builds the photo list for a rocket's detail gallery:
 *  1. the rocket's own Launch Library image, first;
 *  2. photos from the Wikipedia article about the rocket family.
 */

import type { Rocket } from '@/types/rocket'
import type { RocketPhoto, WikiMediaListDto } from '@/types/photo'

export const MAX_GALLERY_PHOTOS = 8

/**
 * Wikipedia articles for a rocket, most specific first. The next article is
 * only used when the first has too few photos. Rockets added in the app have
 * no article: their photos would show a different rocket. A rocket without an
 * image of its own has none either: it keeps the "no image" placeholder, as on
 * its card (e.g. Starship V3, which has not flown yet).
 */
export function wikipediaArticlesFor (rocket: Pick<Rocket, 'name' | 'isLocal' | 'imageUrl'>): string[] {
  if (rocket.isLocal || !rocket.imageUrl) return []
  const name = rocket.name.toLowerCase()
  if (name.includes('falcon heavy')) return ['Falcon_Heavy']
  if (/falcon 1(\D|$)/.test(name)) return ['Falcon_1']
  if (name.includes('falcon 9')) return ['Falcon_9']
  if (name.includes('super heavy')) return ['SpaceX_Super_Heavy', 'SpaceX_Starship']
  if (name.includes('starship')) return ['SpaceX_Starship']
  return []
}

// Only JPEG files: on these articles PNG / SVG / STL files are drawings, 3D
// models or logos. Also skip JPEGs that are not photos of the rocket
// (patches, diagrams, cut-aways, artist concepts, portraits).
const PHOTO_FILE = /\.jpe?g$/i
const NOT_A_PHOTO = /logo|icon|insignia|patch|emblem|seal|diagram|chart|graph|map|flag|comparison|profile|render|visu|structure|interplanetary|musk|elon|ceo/i

/** Wikipedia `media-list` → photos (largest size, full https URL, caption, credit). */
export function toWikiPhotos (dto: WikiMediaListDto): RocketPhoto[] {
  const photos: RocketPhoto[] = []
  for (const item of dto.items ?? []) {
    const title = item.title ?? ''
    if (item.type !== 'image' || item.showInGallery === false || !PHOTO_FILE.test(title) || NOT_A_PHOTO.test(title)) continue
    const raw = item.srcset?.[item.srcset.length - 1]?.src
    if (!raw) continue
    const src = (raw.startsWith('//') ? `https:${raw}` : raw).split('?')[0]
    photos.push({
      src,
      caption: item.caption?.text?.trim() || null,
      credit: {
        label: 'Wikimedia Commons',
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title).replace(/%3A/g, ':')}`,
      },
    })
  }
  return photos
}

/** The rocket's own image first, then the extra photos; no duplicates, at most `max`. */
export function buildGallery (
  rocket: Pick<Rocket, 'imageUrl'>,
  extra: RocketPhoto[],
  max = MAX_GALLERY_PHOTOS,
): RocketPhoto[] {
  const own: RocketPhoto[] = rocket.imageUrl
    ? [{ src: rocket.imageUrl, caption: null, credit: null }]
    : []
  const seen = new Set<string>()
  return [...own, ...extra]
    .filter(photo => {
      if (seen.has(photo.src)) return false
      seen.add(photo.src)
      return true
    })
    .slice(0, max)
}
