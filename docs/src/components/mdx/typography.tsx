import type { ComponentType } from 'react'

import { Bordered, Box, Text } from '@lifeforge/ui'

type Props = Record<string, unknown> & { children?: React.ReactNode }

export const MDX_COMPONENTS: Record<string, ComponentType<Props>> = {
  em: props => <Text {...props} as="em" />,
  strong: props => (
    <Text
      {...props}
      as="strong"
      color={{ base: 'bg-800', dark: 'bg-100' }}
      weight="semibold"
    />
  ),
  h1: props => <Text {...props} as="h1" my="sm" size="4xl" weight="bold" />,
  h2: props => (
    <Text
      {...props}
      as="h2"
      mt={{ base: 'lg', sm: 'xl' }}
      size={{ base: '2xl', sm: '3xl' }}
      weight="semibold"
    />
  ),
  h3: props => (
    <Text
      {...props}
      as="h3"
      mt="xl"
      size={{ base: 'xl', sm: '2xl' }}
      weight="semibold"
    />
  ),
  h4: props => (
    <Text
      {...props}
      as="h4"
      mt="lg"
      size={{ base: 'lg', sm: 'xl' }}
      weight="semibold"
    />
  ),
  h5: props => (
    <Text
      {...props}
      as="h5"
      mt="lg"
      size={{ base: 'base', sm: 'lg' }}
      weight="semibold"
    />
  ),
  h6: props => (
    <Text
      {...props}
      as="h6"
      color="custom-500"
      size={{ base: 'base', sm: 'lg' }}
      weight="medium"
    />
  ),
  p: props => (
    <Text
      {...props}
      as="p"
      color={{ base: 'bg-600', dark: 'bg-400' }}
      mt="lg"
    />
  ),
  a: props => (
    <Text
      {...props}
      as="a"
      color="custom-500"
      decoration="underline"
      weight="medium"
    />
  ),
  ul: props => (
    <Box {...props} as="ul" mt="md" pl="lg" style={{ listStyleType: 'disc' }} />
  ),
  ol: props => (
    <Box
      {...props}
      as="ol"
      mt="md"
      pl="lg"
      style={{ listStyleType: 'decimal' }}
    />
  ),
  li: props => (
    <Text
      {...props}
      as="li"
      color={{ base: 'bg-600', dark: 'bg-400' }}
      py="xs"
    />
  ),
  table: props => (
    <Bordered
      {...props}
      as="table"
      borderColor={{ base: 'bg-200', dark: 'bg-800' }}
      borderSide="all"
      borderWidth="1.5px"
      mt="lg"
      r="sm"
      style={{
        borderCollapse: 'separate',
        borderSpacing: 0,
        overflow: 'hidden'
      }}
      width="100%"
    />
  ),
  th: props => (
    <Bordered
      asChild
      bg={{ base: 'bg-200', dark: 'bg-800' }}
      borderColor={{ base: 'bg-200', dark: 'bg-800' }}
      borderSide="all"
      borderWidth="1.5px"
    >
      <Text {...props} align="left" as="th" px="md" py="sm" />
    </Bordered>
  ),
  td: props => (
    <Bordered
      asChild
      borderColor={{ base: 'bg-200', dark: 'bg-800' }}
      borderSide="all"
      borderWidth="1.5px"
    >
      <Text {...props} align="left" as="td" px="md" py="sm" />
    </Bordered>
  ),
  blockquote: props => (
    <Bordered
      {...props}
      as="blockquote"
      borderColor={{ base: 'bg-200', dark: 'bg-800' }}
      borderSide="left"
      borderWidth="4px"
      my="md"
      pl="md"
      style={{ fontStyle: 'italic' }}
    />
  ),
  hr: props => (
    <Bordered
      {...props}
      as="hr"
      borderColor={{ base: 'bg-200', dark: 'bg-800' }}
      borderSide="top"
      borderWidth="1.5px"
      mt={{ base: 'xl', sm: '2xl' }}
    />
  ),
  img: props => (
    <img
      {...props}
      alt={props.alt ?? ''}
      style={{
        display: 'block',
        width: '90%',
        margin: '1.5rem auto',
        borderRadius: 'var(--radius-lg)',
        boxShadow:
          '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)'
      }}
    />
  )
}
