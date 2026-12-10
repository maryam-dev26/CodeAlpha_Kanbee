import type { ChangeEvent, ReactNode, Ref } from 'react'
import FieldShell from './FieldShell'
import { controlClassName } from './fieldStyles'

interface TextFieldProps {
  id: string
  label: string
  type?: 'text' | 'email' | 'password' | 'date'
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  autoComplete?: string
  error?: string
  required?: boolean
  showOptional?: boolean
  maxLength?: number
  hint?: ReactNode
  trailing?: ReactNode
  autoFocus?: boolean
  inputRef?: Ref<HTMLInputElement>
}

function TextField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  required = false,
  showOptional = false,
  maxLength,
  hint,
  trailing,
  autoFocus = false,
  inputRef,
}: TextFieldProps) {
  const errorId = `${id}-error`

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      showOptional={showOptional}
      error={error}
      hint={hint}
    >
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          autoFocus={autoFocus}
          required={required}
          aria-required={required || undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={controlClassName(Boolean(error), trailing ? 'pr-11' : '')}
        />

        {trailing && (
          <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>
        )}
      </div>
    </FieldShell>
  )
}

export default TextField
