/**
 * utils/image.ts
 *
 * Turns a rocket image URL into the URL the browser should load.
 */

import { IMAGE_PROXY_URL } from '@/config'

/**
 * Returns `url` unchanged when no proxy is set; otherwise sends it through the
 * proxy. `data:` and `blob:` URLs are never proxied.
 */
export function resolveImageUrl (url: string | null, proxy: string = IMAGE_PROXY_URL): string | null {
  if (!url) return null
  if (!proxy || !/^https?:\/\//i.test(url)) return url
  return `${proxy}${encodeURIComponent(url)}`
}
