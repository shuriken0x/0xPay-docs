import React from "react"
import { Gallery, Item } from "react-photoswipe-gallery"

type Props = {
  images: {
    src: string
    alt?: string
    width: number
    height: number
  }[]
}

export function ZoomableImage({ images }: Props) {
  return (
    <Gallery
      options={{
        arrowPrev: true,
        arrowNext: true,
        arrowKeys: true, // enables keyboard left/right arrows
      }}
    >
      <div className="gallery">
        {images.map(({ src, alt = "", width, height }) => {
          return (
            <Item key={src} original={src} width={width} height={height}>
              {({ ref, open }) => (
                <img
                  className="gallery_image"
                  ref={ref as any}
                  src={src}
                  alt={alt}
                  onClick={open}
                  style={{
                    cursor: "zoom-in",
                    maxWidth: "100%",
                    height: "auto",
                  }}
                />
              )}
            </Item>
          )
        })}
      </div>
    </Gallery>
  )
}
