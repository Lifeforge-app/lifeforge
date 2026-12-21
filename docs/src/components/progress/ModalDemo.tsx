import {
  Button,
  Flex,
  ModalHeader,
  ModalManager,
  ModalProvider,
  Text,
  useModalStore
} from '@lifeforge/ui'

function DeleteDialog({
  data,
  onClose
}: {
  data: { name: string }
  onClose: () => void
}) {
  return (
    <>
      <ModalHeader
        icon="tabler:trash"
        namespace={false}
        title="Delete file"
        onClose={onClose}
      />
      <Text>Are you sure you want to delete {data.name}?</Text>
      <Flex gap="sm" justify="end" mt="lg">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button dangerous icon="tabler:trash" onClick={onClose}>
          Delete
        </Button>
      </Flex>
    </>
  )
}

DeleteDialog.modalRole = 'alertdialog' as const

function ModalTrigger() {
  const { open } = useModalStore()

  return (
    <Button
      icon="tabler:window"
      onClick={() => open(DeleteDialog, { name: 'notes.md' })}
    >
      Open modal
    </Button>
  )
}

export default function ModalDemo() {
  return (
    <ModalProvider>
      <ModalManager />
      <ModalTrigger />
    </ModalProvider>
  )
}
