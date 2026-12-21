import { useState } from 'react'
import Zoom, { type UncontrolledProps } from 'react-medium-image-zoom'

import { surface } from '@/system'

import { Box, type BoxProps } from '../Box'
import { Image, type ImageProps } from './Image'

export type ZoomableImageProps = BoxProps & {
  imageProps: ImageProps
  /** Source used for the zoomed image. Defaults to `src`. */
  zoomSrc?: string
  /** Additional props forwarded to `react-medium-image-zoom`. */
  zoomProps?: Omit<UncontrolledProps, 'children' | 'zoomMargin'>
}

export function ZoomableImage({
  imageProps: { src, alt, onError, ...restImageProps },
  zoomSrc,
  zoomProps,
  bg = surface.defaultInteractive,
  ...frameProps
}: ZoomableImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const failed = failedSrc !== null && failedSrc === src

  const { zoomImg, ...restZoomProps } = zoomProps ?? {}

  const image = (
    <Image
      {...restImageProps}
      alt={alt}
      height="100%"
      src={failed ? undefined : src}
      width="100%"
      onError={event => {
        setFailedSrc(src ?? null)
        onError?.(event)
      }}
    />
  )

  return (
    <Box bg={bg} overflow="hidden" {...frameProps}>
      {!src || failed ? (
        image
      ) : (
        <Zoom
          zoomImg={{
            alt,
            src: zoomSrc ?? src,
            ...zoomImg
          }}
          zoomMargin={40}
          {...restZoomProps}
        >
          {image}
        </Zoom>
      )}
    </Box>
  )
}
