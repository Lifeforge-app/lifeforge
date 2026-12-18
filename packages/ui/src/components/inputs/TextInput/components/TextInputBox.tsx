import clsx from 'clsx'

import { Placeholder } from '@/components/inputs/shared/components/Placeholder'
import { autoFocusableRef } from '@/components/inputs/shared/utils/autoFocusableRef'
import { useModalInitialFocus } from '@/components/overlays/modals/ModalA11yContext'

import type { InputSize, InputVariant } from '../../shared/types'
import { textInputBoxRecipe } from './TextInputBox.css'

export function TextInputBox({
  value,
  onChange,
  onRawChange,
  isPassword = false,
  inputMode,
  showPassword,
  placeholder,
  inputRef,
  disabled = false,
  className = '',
  autoFocus = false,
  variant = 'classic',
  size = 'default',
  onEnter,
  onKeyDown,
  ...inputProps
}: {
  value: string
  onChange: (value: string) => void
  onRawChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  isPassword?: boolean
  inputMode?:
    | 'none'
    | 'text'
    | 'tel'
    | 'url'
    | 'email'
    | 'numeric'
    | 'decimal'
    | 'search'
    | undefined
  showPassword?: boolean
  placeholder: string
  inputRef?: React.RefObject<HTMLInputElement | null>
  autoFocus?: boolean
  disabled?: boolean
  className?: string
  variant?: InputVariant
  size?: InputSize
  onEnter?: () => void
} & Omit<React.HTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const inputClassName = textInputBoxRecipe({
    variant,
    size: variant === 'plain' ? size : undefined
  })
  const modalInitialFocus = useModalInitialFocus()

  return (
    <>
      {isPassword && (
        <input hidden type="password" value="" onChange={() => {}} />
      )}
      <Placeholder
        color={variant === 'classic' ? 'transparent' : 'default'}
        focusColor="default"
      >
        <input
          ref={autoFocusableRef(
            autoFocus,
            inputRef,
            undefined,
            modalInitialFocus
          )}
          aria-label={placeholder}
          autoComplete="off"
          className={clsx(inputClassName, className)}
          disabled={disabled}
          inputMode={inputMode}
          placeholder={placeholder}
          style={
            isPassword && showPassword !== true ? { fontFamily: 'Arial' } : {}
          }
          type={isPassword && showPassword !== true ? 'password' : 'text'}
          value={value}
          onChange={e => {
            if (onRawChange) {
              onRawChange(e)
            }
            onChange(e.target.value)
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && onEnter) {
              onEnter()
            }

            if (onKeyDown) {
              onKeyDown(e)
            }
          }}
          {...inputProps}
        />
      </Placeholder>
    </>
  )
}
