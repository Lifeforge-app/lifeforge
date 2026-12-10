import { Flex, Icon, Text } from '@lifeforge/ui'

/** Same lockup as apps/web/src/system/auth/components/AuthHeader.tsx. */
function Logo() {
  return (
    <Flex align="center" gap="xs">
      <Icon color="primary" icon="tabler:hammer" />
      <Text weight="semibold" whiteSpace="nowrap">
        LifeForge
        <Text color="primary">.</Text>
      </Text>
    </Flex>
  )
}

export default Logo
