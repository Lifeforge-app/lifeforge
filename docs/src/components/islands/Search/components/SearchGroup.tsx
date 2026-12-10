import {
  Box,
  Card,
  Flex,
  Stack,
  Text,
  WithDivide,
  surface
} from '@lifeforge/ui'

import { useSearchContext } from '../contexts/SearchContext'
import type { SearchGroupData } from '../types'

export function SearchGroup({ group }: { group: SearchGroupData }) {
  const { activeIndex, selectResult } = useSearchContext()

  return (
    <Box>
      <Flex align="center" gap="sm" mb="sm" pl="md" position="relative">
        <Box
          bg="custom-500"
          bottom="0"
          height="90%"
          left="0"
          position="absolute"
          r="full"
          top="0"
          width="0.25rem"
        />
        <Text
          as="a"
          href={group.header.href}
          size="lg"
          weight="semibold"
          onClick={selectResult}
        >
          {group.header.title}
        </Text>
      </Flex>
      <Stack gap="none">
        {group.children.map(({ index, row }) => (
          <WithDivide key={row.href} axis="y">
            <Box>
              <Card
                isInteractive
                as="a"
                bg={
                  index === activeIndex
                    ? surface.lightInteractive
                    : surface.defaultInteractive
                }
                direction="column"
                href={row.href}
                shadow={false}
                onClick={selectResult}
              >
                <Text weight="medium">{row.title}</Text>
                {row.excerpt && (
                  <Text
                    color="muted"
                    dangerouslySetInnerHTML={{ __html: row.excerpt }}
                    size="sm"
                  />
                )}
              </Card>
            </Box>
          </WithDivide>
        ))}
      </Stack>
    </Box>
  )
}
