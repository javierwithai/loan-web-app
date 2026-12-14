import { errorId } from '../../../shared/components/Field/errorId'
import { Field } from '../../../shared/components/Field/Field'

interface Props {
  readonly name: string
  readonly label: string
  readonly value: string
  readonly error?: string
  readonly inputMode?: 'numeric' | 'decimal'
  readonly onChange: (value: string) => void
}

export function FormField({ name, label, value, error, inputMode, onChange }: Props) {
  const id = `plan-${name}`
  return (
    <Field controlId={id} label={label} error={error}>
      <input
        id={id}
        name={name}
        value={value}
        inputMode={inputMode}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId(id) : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  )
}
