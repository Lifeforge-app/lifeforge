import { Bordered, Box, Flex, Stack, Text } from '@lifeforge/ui'

import type { DocSection } from '@/lib/routes'

interface Props {
  routes: DocSection[]
  pathname: string
}

function Sidebar({ routes, pathname }: Props) {
  return (
    <>
      <button
        aria-hidden="true"
        className="sidebar-backdrop"
        id="sidebar-backdrop"
        tabIndex={-1}
        type="button"
      />
      <Box
        as="aside"
        bg={{ base: 'bg-100', dark: 'bg-900' }}
        className="sidebar-panel"
        height="100%"
        id="sidebar"
        left="0"
        minHeight="0"
        position={{ base: 'fixed', xl: 'static' }}
        width={{ base: '100%', sm: '75%', md: '50%', xl: '20em' }}
        zIndex="9999"
      >
        <Flex direction="column" height="100%" overflowY="auto">
          <Stack gap="lg" p="2xl">
            {routes.map(({ path, title, children }) => (
              <Box key={path}>
                <Text size="lg" weight="semibold">
                  {title}
                </Text>
                <Bordered
                  borderColor={{ base: 'bg-200', dark: 'bg-800' }}
                  borderSide="left"
                  borderWidth="1.5px"
                  mt="md"
                  position="relative"
                  style={{ isolation: 'isolate' }}
                >
                  {children.map(({ href, title: pageTitle }) => (
                    <Text
                      key={href}
                      as="a"
                      className={`sidebar-link${
                        pathname === href ? ' active' : ''
                      }`}
                      color={
                        pathname === href
                          ? 'custom-500'
                          : {
                              base: 'bg-600',
                              dark: 'bg-400',
                              hover: 'bg-800',
                              darkHover: 'bg-100'
                            }
                      }
                      display="block"
                      href={href}
                      px="md"
                      py="sm"
                      weight={pathname === href ? 'semibold' : 'normal'}
                    >
                      {pageTitle}
                    </Text>
                  ))}
                </Bordered>
              </Box>
            ))}
          </Stack>
        </Flex>
      </Box>
    </>
  )
}

export default Sidebar
