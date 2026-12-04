/**
 * utils/image.ts
 *
 * Turns a rocket image URL into the URL the browser should load.
 */

import { IMAGE_PROXY_URL } from '@/config'

// Loaded directly even when a proxy is set: Wikimedia serves the gallery
// photos to any site, and the proxy cannot fetch some of them.
const DIRECT_HOSTS = /^https:\/\/upload\.wikimedia\.org\//i

/**
 * Returns `url` unchanged when no proxy is set; otherwise sends it through the
 * proxy. `data:` and `blob:` URLs, and Wikimedia photos, are never proxied.
 */
export function resolveImageUrl (url: string | null, proxy: string = IMAGE_PROXY_URL): string | null {
  if (!url) return null
  if (!proxy || !/^https?:\/\//i.test(url) || DIRECT_HOSTS.test(url)) return url
  return `${proxy}${encodeURIComponent(url)}`
}
