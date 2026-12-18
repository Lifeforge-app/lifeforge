import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import type { FileReference } from '@lifeforge/api'
import {
  Button,
  Flex,
  SearchInput,
  Stack,
  WithQuery,
  surface,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import { useFontFamilySelector } from '../../contexts/FontFamilySelectorContext'
import CustomFontList from './components/CustomFontList'
import CustomFontUploadModal from './components/CustomFontUploadModal'

export type CustomFont = {
  id: string
  displayName: string
  family: string
  weight: number
  file: FileReference | null
  previewFile: FileReference | null
}

function CustomFontSelector() {
  const { open } = useModalStore()
  const { scrollableRef } = useFontFamilySelector()
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')

  const customFontsQuery = useQuery(
    forgeAPI.fonts.custom.list
      .input({ page: page.toString(), q: searchQuery })
      .queryOptions()
  )

  const handleUploadClick = () => {
    open(CustomFontUploadModal, {
      openType: 'create'
    })
  }

  const handlePageChange = (page: number) => {
    setPage(page)
    scrollableRef.current?.scrollToTop()
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    setPage(1)
    scrollableRef.current?.scrollToTop()
  }

  return (
    <Stack flex="1" minHeight="0">
      <SearchInput
        bg={surface.lightInteractive}
        debounceMs={300}
        mb="sm"
        namespace="common.personalization"
        searchTarget="fontFamily.items.fontFamily"
        value={searchQuery}
        onChange={handleSearchChange}
      />
      <Button
        icon="tabler:upload"
        mb="sm"
        namespace="common.personalization"
        width="100%"
        onClick={handleUploadClick}
      >
        fontFamily.buttons.uploadButton
      </Button>
      <Flex direction="column" flex="1" height="100%" minHeight="0">
        <WithQuery query={customFontsQuery}>
          {data => (
            <CustomFontList
              data={data}
              page={page}
              searchQuery={searchQuery}
              onPageChange={handlePageChange}
            />
          )}
        </WithQuery>
      </Flex>
    </Stack>
  )
}

export default CustomFontSelector
