import { Icon as IconifyIcon } from '@iconify/react'
import clsx from 'clsx'

import type { ResponsiveProp } from '@/system'
import { getResponsiveStyles } from '@/system/responsive/utils/getResponsiveLayoutStyles'

import { Box } from '../Box'
import { Text, type TextProps } from '../Text'

export type IconProps = Omit<TextProps, 'size'> & {
  icon: string
  size?: ResponsiveProp<string | number>
  /**
   * Render the SVG immediately when the icon data is already registered
   * (e.g. with `addIcon`) instead of waiting for a client mount. Defaults to
   * `true` during SSR, which is what static/print exports need.
   */
  ssr?: boolean
}

export function Icon({
  icon,
  size = '1.25em',
  color,
  ssr,
  ...rest
}: IconProps) {
  const resolvedSize = getResponsiveStyles(
    {
      className: 'lf-size',
      customProperties: ['--lf-size']
    },
    size
  )

  return (
    <Box asChild flexShrink="0">
      <Text
        as="span"
        color={color}
        {...rest}
        asChild
        className={clsx(resolvedSize?.className, rest.className)}
        style={{ ...resolvedSize?.style, ...rest.style }}
      >
        <IconifyIcon icon={icon} ssr={ssr ?? typeof document === 'undefined'} />
      </Text>
    </Box>
  )
}
