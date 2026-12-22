import { Flex, type FlexProps, Icon, Text } from '@/components/primitives'

type LifeForgeLogoSize = 'sm' | 'md' | 'lg'

interface LifeForgeLogoProps {
  size?: LifeForgeLogoSize
  showText?: boolean
  mb?: FlexProps['mb']
}

const SIZE_CONFIG = {
  sm: {
    gap: 'sm',
    iconSize: undefined,
    textSize: 'xl',
    tracking: 'wide',
    dotSize: '2xl'
  },
  md: {
    gap: 'xs',
    iconSize: undefined,
    textSize: '3xl',
    tracking: undefined,
    dotSize: '2xl'
  },
  lg: {
    gap: 'sm',
    iconSize: '2.5em',
    textSize: '3xl',
    tracking: undefined,
    dotSize: 'xl'
  }
} as const

export function LifeForgeLogo({
  size = 'md',
  showText = true,
  mb
}: LifeForgeLogoProps) {
  const config = SIZE_CONFIG[size]

  return (
    <Flex asChild align="center" flexShrink="0" gap={config.gap} mb={mb}>
      <Text
        as="h1"
        size={config.textSize}
        weight="semibold"
        whiteSpace="nowrap"
      >
        <Icon color="primary" icon="tabler:hammer" size={config.iconSize} />
        {showText && (
          <Text tracking={config.tracking}>
            LifeForge
            <Text color="primary" size={config.dotSize}>
              .
            </Text>
          </Text>
        )}
      </Text>
    </Flex>
  )
}
