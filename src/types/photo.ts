/**
 * types/photo.ts
 *
 * One photo in a rocket's detail gallery.
 */

export interface RocketPhoto {
  src: string
  /** What the photo shows, when the source has a caption. */
  caption: string | null
  /** Where the photo comes from; required for Wikimedia Commons photos. */
  credit: { label: string, url: string } | null
}

/** The parts of Wikipedia's `page/media-list` response the app reads. */
export interface WikiMediaListDto {
  items?: {
    title?: string
    type?: string
    showInGallery?: boolean
    caption?: { text?: string } | null
    srcset?: { src?: string, scale?: string }[]
  }[]
}
