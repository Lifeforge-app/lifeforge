import { Button, Flex, IconTooltip, Text, Tooltip } from '@lifeforge/ui'

export default function TooltipDemo() {
  return (
    <Flex align="center" gap="xl" justify="center" wrap="wrap">
      <Flex align="center" gap="sm">
        <Button data-tooltip-id="demo-tooltip" variant="secondary">
          Hover over me
        </Button>
        <Tooltip id="demo-tooltip">
          General-purpose tooltip attached through data-tooltip-id.
        </Tooltip>
      </Flex>
      <Flex align="center" gap="sm">
        <Text>Icon trigger</Text>
        <IconTooltip icon="tabler:info-circle" id="demo-icon-tooltip">
          IconTooltip handles the icon-trigger pattern.
        </IconTooltip>
      </Flex>
    </Flex>
  )
}
