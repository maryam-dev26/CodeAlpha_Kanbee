import type { ChangeEvent, ReactNode, Ref } from 'react'
import FieldShell from './FieldShell'
import { controlClassName } from './fieldStyles'

interface TextAreaFieldProps {
  id: string
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  error?: string
  required?: boolean
  showOptional?: boolean
  maxLength?: number
  rows?: number
  hint?: ReactNode
  textareaRef?: Ref<HTMLTextAreaElement>
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  showOptional = false,
  maxLength,
  rows = 5,
  hint,
  textareaRef,
}: TextAreaFieldProps) {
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
      <textarea
        ref={textareaRef}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        required={required}
        aria-required={required || undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`${controlClassName(Boolean(error))} resize-y`}
      />
    </FieldShell>
  )
}

export default TextAreaField
