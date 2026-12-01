import { useState } from 'react'
import { Gallery, type ThumbnailImageProps } from 'react-grid-gallery'
import Lightbox from 'yet-another-react-lightbox'
import Captions from 'yet-another-react-lightbox/plugins/captions'
import type { FlickrPhoto } from '../lib/flickr'

import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/captions.css'

function Thumbnail({ imageProps: { src, alt, style } }: ThumbnailImageProps) {
  return (
    <button
      className="photo-thumbnail"
      type="button"
      aria-label={`Open photo: ${alt}`}
    >
      <img src={src} alt={alt} style={style} loading="lazy" decoding="async" />
    </button>
  )
}

export default function PhotoGallery({ photos }: { photos: FlickrPhoto[] }) {
  const [index, setIndex] = useState(-1)

  return (
    <>
      <Gallery
        images={photos.map(({ thumbnail }) => thumbnail)}
        enableImageSelection={false}
        thumbnailImageComponent={Thumbnail}
        onClick={(clickedIndex) => setIndex(clickedIndex)}
      />
      <Lightbox
        slides={photos.map(({ slide }) => slide)}
        open={index >= 0}
        index={Math.max(0, index)}
        close={() => setIndex(-1)}
        plugins={[Captions]}
      />
    </>
  )
}
