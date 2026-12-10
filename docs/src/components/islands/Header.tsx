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
              size="xl"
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
              aria-label="Search documentation"
              as="button"
              bg={{ base: 'bg-50', dark: colorWithOpacity('bg-800', '50%') }}
              className="search-trigger"
              display={{ base: 'none', md: 'flex' }}
              gap="sm"
              id="search-open"
              mr="sm"
              px="sm"
              py="xs"
              r="full"
              type="button"
            >
              <Icon color="muted" icon="tabler:search" size="1rem" />
              <Flex centered>
                <Icon color="muted" icon="tabler:command" size="1rem" />
                <Text color="muted" ml="xs" size="sm">
                  K
                </Text>
              </Flex>
            </Flex>
            <Button
              aria-label="Search documentation"
              display={{ base: 'flex', md: 'none' }}
              icon="tabler:search"
              id="search-open-mobile"
              p="sm"
              variant="plain"
            />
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
              <Box asChild display={{ base: 'none', md: 'block' }}>
                <img
                  alt="GitHub stars"
                  height="20"
                  src="https://img.shields.io/github/stars/LifeForge-app/lifeforge?style=for-the-badge&color=%2396b85a"
                />
              </Box>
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
