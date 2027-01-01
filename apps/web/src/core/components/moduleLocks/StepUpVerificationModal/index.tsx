import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@lifeforge/api'
import {
  Flex,
  FormModal,
  Icon,
  ListboxInput,
  ListboxOption,
  Text,
  TextField,
  toast
} from '@lifeforge/ui'

import {
  type StepUpMethod,
  useAvailableMethods
} from './hooks/useAvailableMethods'
import { useVerify } from './hooks/useVerify'

const NAMESPACE = 'common.module-lock'

interface StepUpVerificationModalData {
  purpose: 'module' | 'config'
  moduleId?: string
  action?: 'lock' | 'unlock'
  onVerified: () => Promise<void> | void
}

function StepUpVerificationModal({
  data: { purpose, moduleId, action, onVerified },
  onClose
}: {
  data: StepUpVerificationModalData
  onClose: () => void
}) {
  const { t } = useTranslation('common.module-lock')
  const title = action ?? 'title'
  const icon = action === 'unlock' ? 'tabler:lock-open' : 'tabler:lock'
  const { userData } = useAuth()
  const availableMethods = useAvailableMethods()
  const [selectedMethod, setSelectedMethod] = useState<StepUpMethod | null>(
    null
  )
  const passkeyTriggeredRef = useRef(false)

  const form = useForm<{ credential: string }>({
    defaultValues: { credential: '' }
  })

  const defaultMethod: StepUpMethod = availableMethods.some(
    method => method.value === 'passkey'
  )
    ? 'passkey'
    : 'password'

  const activeMethod: StepUpMethod =
    selectedMethod &&
    availableMethods.some(method => method.value === selectedMethod)
      ? selectedMethod
      : defaultMethod

  const verify = useVerify({
    activeMethod,
    purpose,
    moduleId,
    onVerified
  })

  useEffect(() => {
    if (activeMethod !== 'passkey' || !userData) {
      passkeyTriggeredRef.current = false

      return
    }

    if (passkeyTriggeredRef.current) return

    passkeyTriggeredRef.current = true

    void form.handleSubmit(async () => {
      try {
        await verify({ credential: '' })
        onClose()
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to verify. Please try again.'
        )
      }
    })()
  }, [activeMethod, userData, verify, form, onClose])

  return (
    <FormModal
      form={form}
      submissionConfig={{
        disabled: activeMethod === 'passkey' && form.formState.isSubmitting,
        handler: verify,
        icon: 'tabler:arrow-right',
        iconPosition: 'end',
        label: 'buttons.proceed'
      }}
      uiConfig={{
        icon,
        namespace: NAMESPACE,
        title,
        onClose,
        loading: !userData,
        submitOnEnter: true
      }}
    >
      {availableMethods.length > 1 && (
        <ListboxInput
          icon="tabler:shield-lock"
          label="method"
          namespace={NAMESPACE}
          renderContent={value => {
            const method = availableMethods.find(item => item.value === value)

            return method ? (
              <Flex align="center" gap="sm">
                <Icon icon={method.icon} />
                <Text>{method.label}</Text>
              </Flex>
            ) : null
          }}
          value={activeMethod}
          onChange={value => setSelectedMethod(value as StepUpMethod)}
        >
          {availableMethods.map(method => (
            <ListboxOption
              key={method.value}
              icon={method.icon}
              label={method.label}
              value={method.value}
            />
          ))}
        </ListboxInput>
      )}
      {activeMethod !== 'passkey' && (
        <TextField
          autoFocus
          isPassword={activeMethod === 'password'}
          control={form.control}
          icon={activeMethod === 'totp' ? 'tabler:lock-access' : 'tabler:key'}
          inputMode={activeMethod === 'totp' ? 'numeric' : undefined}
          label={activeMethod}
          name="credential"
          namespace={NAMESPACE}
          placeholder={
            activeMethod === 'totp' ? '000000' : t('placeholders.password')
          }
        />
      )}
    </FormModal>
  )
}

export default StepUpVerificationModal
