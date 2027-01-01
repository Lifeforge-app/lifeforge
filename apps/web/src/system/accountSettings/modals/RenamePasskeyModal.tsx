import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import z from 'zod'

import { FormModal, TextField, toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function RenamePasskeyModal({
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
    name: z.string().trim().min(1, t('messages.passkeys.nameRequired'))
  })

  const form = useForm({
    defaultValues: {
      name: passkey.name
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const renameMutation = useMutation(
    forgeAPI.auth.passkey.credentials.rename.mutationOptions()
  )

  return (
    <FormModal
      form={form}
      submissionConfig={{
        template: 'update',
        handler: async values => {
          await renameMutation.mutateAsync({
            id: passkey.id,
            name: values.name.trim()
          })

          await queryClient.invalidateQueries({
            queryKey: forgeAPI.auth.passkey.credentials.list.key
          })
          toast.success(t('messages.passkeys.renameSuccess'))
        }
      }}
      uiConfig={{
        icon: 'tabler:pencil',
        namespace: 'common.account-settings',
        title: 'renamePasskey',
        onClose
      }}
    >
      <TextField
        autoFocus
        required
        control={form.control}
        icon="tabler:fingerprint"
        label="passkeyName"
        name="name"
        placeholder=""
      />
    </FormModal>
  )
}

export default RenamePasskeyModal
