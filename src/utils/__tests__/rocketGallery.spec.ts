import { describe, expect, it } from 'vitest'
import { buildGallery, toWikiPhotos, wikipediaArticlesFor } from '@/utils/rocketGallery'
import type { RocketPhoto } from '@/types/photo'

const photo = (src: string): RocketPhoto => ({ src, caption: null, credit: null })

describe('wikipediaArticlesFor', () => {
  it.each([
    ['Falcon 1', ['Falcon_1']],
    ['Falcon 9 Block 5', ['Falcon_9']],
    ['Falcon 9 v1.0', ['Falcon_9']],
    ['Falcon Heavy', ['Falcon_Heavy']],
    ['Starship V3', ['SpaceX_Starship']],
    ['Starship Prototype', ['SpaceX_Starship']],
    ['Super Heavy Prototype', ['SpaceX_Super_Heavy', 'SpaceX_Starship']],
    ['Electron', []],
  ])('%s → %j', (name, articles) => {
    expect(wikipediaArticlesFor({ name, isLocal: false, imageUrl: 'https://x/own.jpg' })).toEqual(articles)
  })

  it('has no article for rockets added in the app', () => {
    expect(wikipediaArticlesFor({ name: 'Falcon 9 copy', isLocal: true, imageUrl: 'https://x/own.jpg' })).toEqual([])
  })

  it('has no article for a rocket without its own image, so it keeps the placeholder', () => {
    expect(wikipediaArticlesFor({ name: 'Starship V3', isLocal: false, imageUrl: null })).toEqual([])
  })
})

describe('toWikiPhotos', () => {
  it('keeps photos (largest size, https, no query) with caption and credit', () => {
    const photos = toWikiPhotos({
      items: [
        {
          title: 'File:Falcon_1_Flight_4_liftoff.jpg',
          type: 'image',
          showInGallery: true,
          caption: { text: ' Flight 4 liftoff ' },
          srcset: [
            { src: '//upload.wikimedia.org/a/500px-F1.jpg?utm_source=x', scale: '1x' },
            { src: '//upload.wikimedia.org/a/1000px-F1.jpg?utm_source=x', scale: '2x' },
          ],
        },
      ],
    })
    expect(photos).toEqual([{
      src: 'https://upload.wikimedia.org/a/1000px-F1.jpg',
      caption: 'Flight 4 liftoff',
      credit: { label: 'Wikimedia Commons', url: 'https://en.wikipedia.org/wiki/File:Falcon_1_Flight_4_liftoff.jpg' },
    }])
  })

  it('keeps only JPEG photos: drops logos, patches, diagrams, 3D models, PNG drawings, portraits, videos and items not meant for a gallery', () => {
    const item = (title: string, extra = {}) => ({ title, type: 'image', srcset: [{ src: `//x/${title}` }], ...extra })
    const photos = toWikiPhotos({
      items: [
        item('File:SpaceX_logo.png'),
        item('File:CRS-1_patch.png'),
        item('File:Falcon_9_diagram.jpg'),
        item('File:Rocket.svg'),
        item('File:Launch.webm'),
        item('File:Falcon_9.stl'),
        item('File:Fairing_F9.png'),
        item('File:Starship_internal_structure.jpg'),
        item('File:Elon_and_the_rocket.jpg'),
        item('File:Hidden.jpg', { showInGallery: false }),
        { title: 'File:Clip.ogv', type: 'video' },
        { title: 'File:No_src.jpg', type: 'image' },
        item('File:Good.jpg'),
        item('File:Also_good.JPEG'),
      ],
    })
    expect(photos.map(p => p.src)).toEqual(['https://x/File:Good.jpg', 'https://x/File:Also_good.JPEG'])
  })

  it('handles an empty response', () => {
    expect(toWikiPhotos({})).toEqual([])
  })
})

describe('buildGallery', () => {
  it('puts the rocket image first, removes duplicates and caps the length', () => {
    const extra = ['a', 'own', 'b', 'a', 'c', 'd'].map(photo)
    expect(buildGallery({ imageUrl: 'own' }, extra, 4).map(p => p.src)).toEqual(['own', 'a', 'b', 'c'])
  })

  it('works without a rocket image', () => {
    expect(buildGallery({ imageUrl: null }, [photo('a')]).map(p => p.src)).toEqual(['a'])
    expect(buildGallery({ imageUrl: null }, [])).toEqual([])
  })
})
