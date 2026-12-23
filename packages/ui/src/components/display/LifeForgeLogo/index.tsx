import { Flex, type FlexProps, Icon, Text } from '@/components/primitives'

type LifeForgeLogoSize = 'sm' | 'md' | 'lg'

interface LifeForgeLogoProps {
  size?: LifeForgeLogoSize
  showText?: boolean
  mb?: FlexProps['mb']
}

const SIZE_CONFIG = {
  sm: {
    gap: 'xs',
    iconSize: undefined,
    textSize: 'xl',
    tracking: 'wide',
    dotSize: 'xl'
  },
  md: {
    gap: 'xs',
    iconSize: undefined,
    textSize: '3xl',
    tracking: undefined,
    dotSize: 'xl'
  },
  lg: {
    gap: 'xs',
    iconSize: '3rem',
    textSize: '4xl',
    tracking: undefined,
    dotSize: '2xl'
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
        leading="none"
        size={config.textSize}
        weight="semibold"
        whiteSpace="nowrap"
      >
        <Icon color="primary" icon="tabler:hammer" size={config.iconSize} />
        {showText && (
          <Text leading="none" tracking={config.tracking}>
            LifeForge
            <Text
              color="primary"
              leading="none"
              size={config.dotSize}
              style={{ lineHeight: 0 }}
            >
              .
            </Text>
          </Text>
        )}
      </Text>
    </Flex>
  )
}
