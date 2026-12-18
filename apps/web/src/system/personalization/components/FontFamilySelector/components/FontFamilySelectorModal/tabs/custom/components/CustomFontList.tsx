import type { InferOutput } from '@lifeforge/api'
import { EmptyStateScreen, Flex, Pagination, Stack } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import CustomFontCard from './CustomFontCard'

function CustomFontList({
  data,
  page,
  searchQuery,
  onPageChange
}: {
  data: InferOutput<typeof forgeAPI.fonts.custom.list>
  page: number
  searchQuery: string
  onPageChange: (page: number) => void
}) {
  if (data.totalItems === 0) {
    return (
      <Flex centered flex="1">
        <EmptyStateScreen
          icon={searchQuery ? 'tabler:search-off' : 'tabler:file-typography'}
          message={{
            id: searchQuery ? 'search' : 'customFont',
            namespace: 'common.personalization',
            tKey: 'fontFamily'
          }}
        />
      </Flex>
    )
  }

  return (
    <Stack>
      <Pagination
        page={page}
        totalPages={data.totalPages}
        onPageChange={onPageChange}
      />
      {data.items.map(font => (
        <CustomFontCard key={font.id} font={font} />
      ))}
      <Pagination
        page={page}
        totalPages={data.totalPages}
        onPageChange={onPageChange}
      />
    </Stack>
  )
}

export default CustomFontList
