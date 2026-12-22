import {
  Box,
  Button,
  Flex,
  LifeForgeLogo,
  SearchInput,
  surface,
  useMainSidebarState
} from '@lifeforge/ui'

function SidebarHeader({
  searchQuery,
  setSearchQuery
}: {
  searchQuery: string
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>
}) {
  const { sidebarExpanded, toggleSidebar } = useMainSidebarState()

  return (
    <>
      <Flex
        align="center"
        flexShrink="0"
        height="6em"
        justify={sidebarExpanded ? 'between' : 'center'}
        overflow={!sidebarExpanded ? 'hidden' : 'auto'}
        px="lg"
      >
        <LifeForgeLogo showText={sidebarExpanded} size="sm" />
        {sidebarExpanded && (
          <Button icon="tabler:menu" variant="plain" onClick={toggleSidebar} />
        )}
      </Flex>
      {sidebarExpanded && (
        <Box px="md">
          <SearchInput
            bg={surface.lightInteractive}
            mb="md"
            namespace="common.sidebar"
            searchTarget="module"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </Box>
      )}
    </>
  )
}

export default SidebarHeader
