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
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        value={value}
        inputMode={inputMode}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={`${id}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  )
}
