import clsx from 'clsx'
import { type DragEventHandler, type Ref } from 'react'

import { Flex, Text, Transition } from '@/components/primitives'
import { colorWithOpacity } from '@/system/colors/color-with-opacity'

import * as styles from './SidebarItemWrapper.css'

export function SidebarItemWrapper({
  active,
  children,
  className,
  collapsed = false,
  onClick,
  ref,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop
}: {
  active: boolean
  children: React.ReactNode
  className?: string
  collapsed?: boolean
  onClick?: () => void
  ref?: Ref<HTMLElement>
  onDragEnter?: DragEventHandler<HTMLElement>
  onDragLeave?: DragEventHandler<HTMLElement>
  onDragOver?: DragEventHandler<HTMLElement>
  onDrop?: DragEventHandler<HTMLElement>
}) {
  return (
    <Transition>
      <Text
        asChild
        color={active ? { base: 'bg-800', dark: 'bg-50' } : 'bg-500'}
        weight={active ? 'semibold' : undefined}
      >
        <Flex
          ref={ref}
          align="center"
          as="li"
          className={clsx(
            'sidebar-item',
            active && !collapsed && styles.listItemActiveIndicator,
            className
          )}
          justify="center"
          position="relative"
          px={collapsed ? 'sm' : 'md'}
          width="100%"
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          <Transition duration="0.1s">
            <Flex
              asChild
              align="center"
              as="button"
              bg={
                active
                  ? {
                      base: colorWithOpacity('bg-200', '50%'),
                      dark: 'bg-800'
                    }
                  : {
                      hover: colorWithOpacity('bg-200', '30%'),
                      darkHover: colorWithOpacity('bg-800', '30%')
                    }
              }
              className="group"
              gap="md"
              height="3.5em"
              justify={collapsed ? 'center' : 'between'}
              pl={collapsed ? 'none' : 'md'}
              position="relative"
              pr={collapsed ? 'none' : 'xs'}
              r="lg"
              role="button"
              style={{
                cursor: 'pointer'
              }}
              tabIndex={0}
              width="100%"
              onClick={onClick}
            >
              <Text align="left">{children}</Text>
            </Flex>
          </Transition>
        </Flex>
      </Text>
    </Transition>
  )
}
