import { Button, Flex } from '@lifeforge/ui'

export default function ButtonColorDemo() {
  return (
    <Flex centered gap="sm" wrap="wrap">
      <Button bg="red-500">Red</Button>
      <Button bg="amber-500">Amber</Button>
      <Button bg="emerald-500">Emerald</Button>
      <Button bg="blue-500">Blue</Button>
      <Button bg="violet-500">Violet</Button>
      <Button bg="pink-500">Pink</Button>
    </Flex>
  )
}
