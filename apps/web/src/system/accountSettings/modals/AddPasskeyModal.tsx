import { zodResolver } from '@hookform/resolvers/zod'
import { startRegistration } from '@simplewebauthn/browser'
import { useQueryClient } from '@tanstack/react-query'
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

function AddPasskeyModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common.account-settings')
  const queryClient = useQueryClient()

  const schema = z.object({
    name: z.string().trim().min(1, t('messages.passkeys.nameRequired'))
  })

  const form = useForm({
    defaultValues: createDefaultValues(schema),
    mode: 'all',
    resolver: zodResolver(schema)
  })

  return (
    <FormModal
      form={form}
      submissionConfig={{
        template: 'create',
        handler: async values => {
          const { flowId, options } =
            await forgeAPI.auth.passkey.register.options.mutateRaw(undefined)

          const registration = await startRegistration({
            optionsJSON: options
          })

          await forgeAPI.auth.passkey.register.verify.mutateRaw({
            flowId,
            name: values.name.trim(),
            response: registration
          })

          await queryClient.invalidateQueries({
            queryKey: forgeAPI.auth.passkey.credentials.list.key
          })
          toast.success(t('messages.passkeys.addSuccess'))
        }
      }}
      uiConfig={{
        icon: 'tabler:fingerprint',
        namespace: 'common.account-settings',
        title: 'addPasskey',
        onClose
      }}
    >
      <Text color="muted">{t('modals.addPasskey.description')}</Text>
      <TextField
        autoFocus
        required
        control={form.control}
        icon="tabler:device-laptop"
        label="passkeyName"
        name="name"
        placeholder=""
      />
    </FormModal>
  )
}

export default AddPasskeyModal
