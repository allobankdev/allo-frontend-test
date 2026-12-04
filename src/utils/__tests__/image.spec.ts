import { describe, expect, it } from 'vitest'
import { resolveImageUrl } from '@/utils/image'

const IMAGE = 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/f9.jpeg'
const PROXY = 'https://images.weserv.nl/?w=800&url='

describe('resolveImageUrl', () => {
  it('returns the URL unchanged without a proxy', () => {
    expect(resolveImageUrl(IMAGE, '')).toBe(IMAGE)
  })

  it('sends http(s) URLs through the proxy, URL-encoded', () => {
    expect(resolveImageUrl(IMAGE, PROXY)).toBe(`${PROXY}${encodeURIComponent(IMAGE)}`)
  })

  it('keeps null and non-http URLs as they are', () => {
    expect(resolveImageUrl(null, PROXY)).toBeNull()
    expect(resolveImageUrl('data:image/png;base64,AAAA', PROXY)).toBe('data:image/png;base64,AAAA')
  })

  it('loads Wikimedia photos directly, even with a proxy', () => {
    const photo = 'https://upload.wikimedia.org/wikipedia/en/2/26/Falcon_1_Flight.jpg'
    expect(resolveImageUrl(photo, PROXY)).toBe(photo)
  })
})
