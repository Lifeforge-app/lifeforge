import { createContext, useContext } from 'react'
import { type FieldValues, type UseFormReturn } from 'react-hook-form'

import { usePromiseLoading } from '@lifeforge/api'

import { LoadingScreen } from '@/components/feedback'
import { Button } from '@/components/inputs'
import { ModalHeader } from '@/components/overlays'
import { Flex, Stack } from '@/components/primitives'
import { toast } from '@/providers'

const NamespaceContext = createContext<string | false | undefined>(undefined)

export function useNamespace() {
  return useContext(NamespaceContext)
}

const SUBMISSION_CONFIG_TEMPLATE = {
  create: {
    label: 'Create',
    icon: 'tabler:plus'
  },
  update: {
    label: 'Update',
    icon: 'tabler:pencil'
  }
} as const

type SubmissionConfig<T extends FieldValues> =
  | {
      template: keyof typeof SUBMISSION_CONFIG_TEMPLATE
      disabled?: boolean
      iconPosition?: 'start' | 'end'
      handler: (data: T) => Promise<unknown> | unknown
    }
  | {
      label: string
      icon: string
      disabled?: boolean
      iconPosition?: 'start' | 'end'
      handler: (data: T) => Promise<unknown> | unknown
    }

export function FormModal<T extends FieldValues>({
  form,
  uiConfig: {
    title,
    icon,
    namespace,
    loading = false,
    onClose,
    headerActions,
    submitOnEnter = false
  },
  submissionConfig,
  children
}: {
  form: UseFormReturn<T>
  uiConfig: {
    title: string | React.ReactNode
    icon: string
    onClose: () => void
    namespace?: string | false
    loading?: boolean
    headerActions?: React.ReactNode
    submitOnEnter?: boolean
  }
  submissionConfig: SubmissionConfig<T>
  children: React.ReactNode
}) {
  const handleSubmit = form.handleSubmit(async values => {
    try {
      await submissionConfig.handler(values)

      onClose()
    } catch (error) {
      console.error(error)
      toast.error(
        (error as Error).message ||
          'Failed to submit form. Please check the console for details'
      )
    }
  })

  const [submitButtonLoading, onSubmitButtonClick] =
    usePromiseLoading(handleSubmit)

  const finalSubmissionConfig =
    'template' in submissionConfig
      ? SUBMISSION_CONFIG_TEMPLATE[submissionConfig.template]
      : submissionConfig

  return (
    <NamespaceContext value={namespace}>
      <Stack
        minWidth="50vw"
        onKeyDown={event => {
          if (
            !submitOnEnter ||
            event.key !== 'Enter' ||
            !(event.target instanceof HTMLInputElement)
          ) {
            return
          }

          event.preventDefault()

          if (submissionConfig.disabled || submitButtonLoading) return

          void onSubmitButtonClick()
        }}
      >
        <ModalHeader
          icon={icon}
          namespace={namespace}
          title={title}
          trailing={headerActions}
          onClose={onClose}
        />
        {!loading ? (
          <>
            {children}
            <Button
              disabled={submissionConfig.disabled}
              icon={finalSubmissionConfig.icon}
              iconPosition={submissionConfig.iconPosition}
              loading={submitButtonLoading}
              mt="lg"
              namespace={namespace}
              width="100%"
              onClick={onSubmitButtonClick}
            >
              {finalSubmissionConfig.label}
            </Button>
          </>
        ) : (
          <Flex
            align="center"
            direction="column"
            flex="1"
            justify="center"
            minHeight="24em"
          >
            <LoadingScreen />
          </Flex>
        )}
      </Stack>
    </NamespaceContext>
  )
}
