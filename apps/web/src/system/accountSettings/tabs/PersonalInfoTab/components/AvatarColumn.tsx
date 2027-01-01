import { useMutation } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth, useUpdateUserData } from '@lifeforge/api'
import {
  Button,
  ConfirmationModal,
  FilePickerModal,
  Flex,
  Icon,
  Image,
  OptionsColumn,
  toast,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function AvatarColumn() {
  const { open } = useModalStore()
  const { t } = useTranslation('common.account-settings')
  const { userData } = useAuth()
  const { updateUserData } = useUpdateUserData()

  async function changeAvatar(file: File | string | null) {
    if (file === null) {
      toast.error('No file selected')

      return
    }

    try {
      const data = await forgeAPI.user.settings.updateAvatar.mutate({
        file
      })

      updateUserData({ identity: { avatar: data } })

      toast.success('Avatar updated successfully')
    } catch {
      toast.error('An error occurred')
    }
  }

  const deleteAvatarMutation = useMutation(
    forgeAPI.user.settings.deleteAvatar.mutationOptions({
      onSuccess: () => {
        updateUserData({ identity: { avatar: null } })
        toast.success('Avatar removed successfully')
      },
      onError: () => {
        toast.error('Failed to remove avatar')
      }
    })
  )
  const handleDeleteAvatar = useCallback(() => {
    open(ConfirmationModal, {
      title: 'Delete Avatar',
      description:
        'Are you sure you want to delete your avatar? This action cannot be undone.',
      confirmationButton: 'delete',
      onConfirm: async () => {
        await deleteAvatarMutation.mutateAsync(undefined)
      }
    })
  }, [])

  if (!userData) return null

  return (
    <OptionsColumn
      description={t('settings.desc.profilePicture')}
      icon="tabler:camera"
      title={t('settings.title.profilePicture')}
    >
      <Image
        shadow
        alt=""
        bg={{ base: 'bg-100', dark: 'bg-800' }}
        fallbackIcon={<Icon color="muted" icon="tabler:user" size="1.5em" />}
        fit="cover"
        flexShrink="0"
        height="3em"
        mr="md"
        r="full"
        src={
          userData.identity.avatar
            ? forgeAPI.getMedia({
                key: userData.identity.avatar.key,
                thumb: '256x0'
              })
            : undefined
        }
        width="3em"
      />
      <Flex align="center" gap="sm" width="100%">
        <Button
          flex="1"
          icon="tabler:photo-hexagon"
          variant={userData.identity.avatar ? 'secondary' : 'primary'}
          onClick={() =>
            open(FilePickerModal, {
              mimeTypes: {
                image: ['jpg', 'jpeg', 'png', 'gif']
              },
              sources: {
                pixabay: true,
                url: true,
                ai: {
                  defaultPrompt:
                    'Generate a cool profile picture of a cyberpunk themed neon green colored cube, the aspect ratio should be 1:1 (squared).'
                }
              },
              enableUrl: true,
              enableAI: true,
              onSelect: file => changeAvatar(file)
            })
          }
        >
          select
        </Button>
        {userData.identity.avatar && (
          <Button
            dangerous
            icon="tabler:trash"
            variant="plain"
            onClick={handleDeleteAvatar}
          >
            remove
          </Button>
        )}
      </Flex>
    </OptionsColumn>
  )
}

export default AvatarColumn
