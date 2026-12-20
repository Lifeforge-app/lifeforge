import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController
} from 'react-hook-form'

import { CurrencyCodeInput } from '@/components/inputs'

import { useNamespace } from '../FormModal'

type CurrencyCodeFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, string | null | undefined>
  label?: string
  icon?: string
  allowNone?: boolean
  noneLabel?: string
  required?: boolean
  disabled?: boolean
  namespace?: string | false
  errorMsg?: string
  className?: string
}

export function CurrencyCodeField<TFieldValues extends FieldValues>({
  control,
  name,
  namespace,
  ...rest
}: CurrencyCodeFieldProps<TFieldValues>) {
  const { field, fieldState } = useController({
    control,
    name
  })

  const contextNamespace = useNamespace()

  const activeNamespace = namespace ?? contextNamespace

  return (
    <CurrencyCodeInput
      errorMsg={fieldState.error?.message}
      namespace={activeNamespace}
      value={field.value ?? ''}
      onChange={field.onChange}
      {...rest}
    />
  )
}
