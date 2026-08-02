import React from "react"
import {Gallery, Item} from "react-photoswipe-gallery"
import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";


type Props = {
  images: {
    src: string
    alt?: string
    width: number
    height: number
  }[]
}

export function ZoomableImage({images}: Props) {
 const { siteConfig } = useDocusaurusContext();
  const baseUrl = siteConfig.baseUrl

  return (
    <Gallery
      options={{
        arrowPrev: true,
        arrowNext: true,
        arrowKeys: true, // enables keyboard left/right arrows
      }}
    >
      <div className="gallery">
        {images.map(({src, alt = "", width, height}) => {
          src = `${baseUrl}${src}`
          return (
            <Item key={src} original={src} width={width} height={height}>
              {({ref, open}) => (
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
