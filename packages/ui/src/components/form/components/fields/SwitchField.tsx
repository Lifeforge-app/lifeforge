import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController
} from 'react-hook-form'

import { Switch } from '@/components/inputs'
import { useInputLabel } from '@/components/inputs/shared/hooks/useInputLabel'
import { Flex, Icon, Stack, Text } from '@/components/primitives'

import { useNamespace } from '../FormModal'

type SwitchFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, boolean | null | undefined>
  label: string
  icon: string
  description?: string
  disabled?: boolean
  namespace?: string | false
}

export function SwitchField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  icon,
  description,
  disabled = false,
  namespace
}: SwitchFieldProps<TFieldValues>) {
  const { field, fieldState } = useController({
    control,
    name
  })

  const contextNamespace = useNamespace()

  const activeNamespace = namespace ?? contextNamespace

  const labelText = useInputLabel({ label, namespace: activeNamespace })

  return (
    <Stack>
      <Flex align="center" justify="between" py="sm">
        <Flex align="center" gap="sm">
          <Icon icon={icon} size="1.5em" />
          <Flex direction="column" gap="none">
            <Text size="lg">{labelText}</Text>
            {description && (
              <Text color="muted" size="sm">
                {description}
              </Text>
            )}
          </Flex>
        </Flex>
        <Switch
          disabled={disabled}
          value={!!field.value}
          onChange={field.onChange}
        />
      </Flex>
      {fieldState.error?.message && (
        <Text color="dangerous" size="sm">
          {fieldState.error.message}
        </Text>
      )}
    </Stack>
  )
}
