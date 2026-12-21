import { Text } from '@/components/primitives'

import { ListboxInput } from '../ListboxInput'
import { ListboxOption } from '../ListboxInput/components/ListboxOption'
import type { InputVariants } from '../shared/types'
import { CURRENCIES } from './constants'

export { CURRENCIES } from './constants'

const CURRENCY_OPTIONS = Object.entries(CURRENCIES).map(([code, currency]) => ({
  label: `${code} - ${currency.name}`,
  value: code
}))

export type CurrencyCodeInputProps = {
  /** The label text displayed above the listbox. */
  label?: string
  /** The icon to display in the listbox button. Defaults to a dollar icon. */
  icon?: string
  /** The current three-letter currency code, or an empty string when unset. */
  value: string
  /** Callback function called when the selected currency code changes. */
  onChange: (value: string) => void
  /** Whether to include a clearable "None" option. */
  allowNone?: boolean
  /** The label for the "None" option when `allowNone` is enabled. */
  noneLabel?: string
  /** Whether the field is required for form validation. */
  required?: boolean
  /** Whether the listbox is disabled and non-interactive. */
  disabled?: boolean
  /** The i18n namespace for internationalization. */
  namespace?: string | false
  /** The error message to display when the field is invalid. */
  errorMsg?: string
  /** Additional CSS class names to apply to the listbox container. */
  className?: string
} & InputVariants<true>

export function CurrencyCodeInput({
  icon = 'tabler:currency-dollar',
  allowNone = false,
  noneLabel = 'None',
  value,
  onChange,
  variant = 'classic',
  size = 'default',
  ...props
}: CurrencyCodeInputProps) {
  const renderContent = (selected: string) => {
    const currency = CURRENCIES[selected]

    return currency ? (
      <>
        {selected}
        <Text as="span" display={{ base: 'none', sm: 'inline' }}>
          {` - ${currency.name}`}
        </Text>
      </>
    ) : (
      selected
    )
  }

  const options = (
    <>
      {allowNone && (
        <ListboxOption
          icon="tabler:ban"
          label={noneLabel}
          selected={value === ''}
          value=""
        />
      )}
      {CURRENCY_OPTIONS.map(option => (
        <ListboxOption
          key={option.value}
          label={option.label}
          selected={option.value === value}
          value={option.value}
        />
      ))}
    </>
  )

  if (variant === 'plain') {
    return (
      <ListboxInput
        {...props}
        icon={icon}
        renderContent={renderContent}
        size={size}
        value={value}
        variant="plain"
        onChange={onChange}
      >
        {options}
      </ListboxInput>
    )
  }

  return (
    <ListboxInput
      {...props}
      icon={icon}
      renderContent={renderContent}
      value={value}
      variant="classic"
      onChange={onChange}
    >
      {options}
    </ListboxInput>
  )
}
