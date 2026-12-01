import { z } from 'astro/zod'

const dimension = z.coerce.number().int().positive()
const flickrPhoto = z.object({
  title: z.string(),
  description: z.object({ _content: z.string() }),
  url_m: z.url(),
  width_m: dimension,
  height_m: dimension,
  url_o: z.url().optional(),
  width_o: dimension.optional(),
  height_o: dimension.optional(),
  url_l: z.url().optional(),
  width_l: dimension.optional(),
  height_l: dimension.optional(),
})

const flickrResponse = z.discriminatedUnion('stat', [
  z.object({
    stat: z.literal('ok'),
    photoset: z.object({
      pages: z.coerce.number().int().nonnegative(),
      photo: z.array(flickrPhoto),
    }),
  }),
  z.object({ stat: z.literal('fail'), message: z.string() }),
])

export async function getFlickrPhotos(apiKey: string) {
  const params = new URLSearchParams({
    method: 'flickr.photosets.getPhotos',
    photoset_id: '72157708283484644',
    user_id: '149210668@N06',
    api_key: apiKey,
    extras: 'description,url_m,url_l,url_o',
    per_page: '500',
    format: 'json',
    nojsoncallback: '1',
  })

  const photos: z.infer<typeof flickrPhoto>[] = []
  let pages = 1
  for (let page = 1; page <= pages; page++) {
    params.set('page', String(page))
    const response = await fetch(
      `https://api.flickr.com/services/rest/?${params}`,
      {
        signal: AbortSignal.timeout(15_000),
      },
    ).catch(() => {
      throw new Error(`Could not reach Flickr (page ${page})`)
    })
    if (!response.ok)
      throw new Error(`Flickr returned HTTP ${response.status} (page ${page})`)
    const result = flickrResponse.safeParse(await response.json())
    if (!result.success) {
      throw new Error(`Unexpected Flickr response (page ${page})`, {
        cause: result.error,
      })
    }
    if (result.data.stat === 'fail') {
      throw new Error(`Flickr: ${result.data.message}`)
    }
    const { photoset } = result.data
    pages = photoset.pages
    photos.push(...photoset.photo)
  }

  return photos.map((photo) => ({
    thumbnail: {
      src: photo.url_m,
      width: photo.width_m,
      height: photo.height_m,
      alt: photo.title || 'Photograph by Tom Begley',
    },
    slide: {
      src: photo.url_o ?? photo.url_l ?? photo.url_m,
      width: photo.url_o
        ? photo.width_o
        : photo.url_l
          ? photo.width_l
          : photo.width_m,
      height: photo.url_o
        ? photo.height_o
        : photo.url_l
          ? photo.height_l
          : photo.height_m,
      alt: photo.title || 'Photograph by Tom Begley',
      description: photo.description._content,
    },
  }))
}

export type FlickrPhoto = Awaited<ReturnType<typeof getFlickrPhotos>>[number]
