import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import z from 'zod'

import {
  FormModal,
  Text,
  TextField,
  createDefaultValues,
  toast
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function DeletePasskeyModal({
  data: { passkey },
  onClose
}: {
  data: {
    passkey: { id: string; name: string }
  }
  onClose: () => void
}) {
  const { t } = useTranslation('common.account-settings')
  const queryClient = useQueryClient()

  const schema = z.object({
    password: z.string().min(1, t('messages.passkeys.passwordRequired'))
  })

  const form = useForm({
    defaultValues: createDefaultValues(schema),
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const removeMutation = useMutation(
    forgeAPI.auth.passkey.credentials.remove.mutationOptions()
  )

  return (
    <FormModal
      form={form}
      submissionConfig={{
        icon: 'tabler:trash',
        label: t('buttons.delete'),
        handler: async values => {
          await removeMutation.mutateAsync({
            id: passkey.id,
            password: values.password
          })

          await queryClient.invalidateQueries({
            queryKey: forgeAPI.auth.passkey.credentials.list.key
          })
          toast.success(t('messages.passkeys.removeSuccess'))
        }
      }}
      uiConfig={{
        icon: 'tabler:trash',
        namespace: 'common.account-settings',
        title: 'deletePasskey',
        onClose
      }}
    >
      <Text color="muted">
        {t('modals.deletePasskey.description', {
          name: passkey.name
        })}
      </Text>
      <TextField
        autoFocus
        isPassword
        required
        control={form.control}
        icon="tabler:lock"
        label="currentPassword"
        name="password"
        placeholder=""
      />
    </FormModal>
  )
}

export default DeletePasskeyModal
