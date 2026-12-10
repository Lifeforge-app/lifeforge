import {
  Bordered,
  Box,
  Button,
  Flex,
  Icon,
  Text,
  Transition,
  colorWithOpacity
} from '@lifeforge/ui'

function Header() {
  return (
    <Transition property={['background-color', 'color', 'border-color']}>
      <Bordered
        asChild
        borderColor={{ base: 'bg-200', dark: 'bg-800' }}
        borderSide="bottom"
        borderWidth="1.5px"
      >
        <Flex
          align="center"
          as="header"
          bg={{ base: 'bg-100', dark: 'bg-900' }}
          gap="xl"
          position="sticky"
          px="lg"
          py="sm"
          top="0"
          width="100%"
          zIndex="55"
        >
          <Flex align="center" as="a" gap="sm" href="/">
            <Icon color="primary" icon="tabler:hammer" size="1.75em" />
            <Text
              as="span"
              display="inline-block"
              leading="none"
              size="2xl"
              weight="semibold"
            >
              <Text display={{ base: 'none', sm: 'inline' }}>
                LifeForge
                <Text color="primary">.</Text>
              </Text>
              <Text ml={{ base: 'none', sm: 'sm' }} weight="medium">
                Docs
              </Text>
            </Text>
          </Flex>
          <Flex align="center" gap="sm" justify="end" width="100%">
            <Flex
              shadow
              align="center"
              as="search"
              bg={{ base: 'bg-50', dark: colorWithOpacity('bg-800', '50%') }}
              display={{ base: 'none', md: 'flex' }}
              gap="sm"
              mr="sm"
              p="sm"
              pl="md"
              r="lg"
              width={{ base: '20rem', lg: '24rem' }}
            >
              <Flex align="center" gap="sm" width="100%">
                <Icon color="muted" icon="tabler:search" size="1.25rem" />
                <Box
                  as="input"
                  bg="transparent"
                  placeholder="Search documentation..."
                  style={{ outline: 'none', padding: '0.25rem' }}
                  type="text"
                  width="100%"
                />
              </Flex>
              <Flex
                shadow
                align="center"
                bg={{
                  base: colorWithOpacity('bg-200', '50%'),
                  dark: colorWithOpacity('bg-800', '90%')
                }}
                p="xs"
                px="sm"
                r="md"
              >
                <Icon color="muted" icon="tabler:command" size="1rem" />
                <Text color="muted" ml="xs" size="sm">
                  K
                </Text>
              </Flex>
            </Flex>
            <Box
              aria-label="Toggle theme"
              as="button"
              id="theme-toggle"
              p="sm"
              type="button"
            >
              <Flex align="center">
                <Icon
                  className="icon-sun"
                  color={{
                    base: 'bg-400',
                    hover: 'bg-800',
                    darkHover: 'bg-100'
                  }}
                  icon="uil:sun"
                  size="1.5rem"
                />
                <Icon
                  className="icon-moon"
                  color={{
                    base: 'bg-400',
                    hover: 'bg-800',
                    darkHover: 'bg-100'
                  }}
                  icon="uil:moon"
                  size="1.5rem"
                />
              </Flex>
            </Box>
            <Flex
              align="center"
              as="a"
              gap="sm"
              href="https://github.com/LifeForge-app/lifeforge"
              p="sm"
              rel="noreferrer"
              target="_blank"
            >
              <Icon
                color={{
                  base: 'bg-400',
                  hover: 'bg-800',
                  darkHover: 'bg-100'
                }}
                icon="uil:github"
                size="1.5rem"
              />
              <img
                alt="GitHub stars"
                height="20"
                src="https://img.shields.io/github/stars/LifeForge-app/lifeforge?style=for-the-badge&color=%2396b85a"
              />
            </Flex>
            <Button
              aria-label="Open navigation"
              display={{ base: 'flex', xl: 'none' }}
              icon="tabler:menu"
              id="sidebar-toggle"
              p="sm"
              variant="plain"
            />
          </Flex>
        </Flex>
      </Bordered>
    </Transition>
  )
}

export default Header
