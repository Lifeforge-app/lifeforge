import { Box, Flex, Image, Text, ZoomableImage } from '@lifeforge/ui'

const PORTRAIT_SRC = 'https://placehold.co/600x900/png'

export default function ImageDemo() {
  return (
    <Flex centered align="start" gap="lg" wrap="wrap">
      <Flex align="center" direction="column" gap="sm">
        <Text color="muted" size="sm" weight="medium">
          Cover
        </Text>
        <Box aspectRatio="16 / 9" overflow="hidden" r="lg" width="14em">
          <Image
            alt="Image with cover fitting"
            fit="cover"
            height="100%"
            src={PORTRAIT_SRC}
            width="100%"
          />
        </Box>
      </Flex>
      <Flex align="center" direction="column" gap="sm">
        <Text color="muted" size="sm" weight="medium">
          Contain
        </Text>
        <Box aspectRatio="16 / 9" overflow="hidden" r="lg" width="14em">
          <Image
            alt="Image with contain fitting"
            fit="contain"
            height="100%"
            src={PORTRAIT_SRC}
            width="100%"
          />
        </Box>
      </Flex>
      <Flex align="center" direction="column" gap="sm">
        <Text color="muted" size="sm" weight="medium">
          Zoomable
        </Text>
        <ZoomableImage
          aspectRatio="3 / 4"
          r="lg"
          width="10em"
          imageProps={{
            alt: 'Zoomable image',
            fit: 'cover',
            src: PORTRAIT_SRC
          }}
        />
      </Flex>
    </Flex>
  )
}
