import { useState, type SubmitEvent } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { Button } from '../../../shared/components/Button/Button'
import { errorId } from '../../../shared/components/Field/errorId'
import { Field } from '../../../shared/components/Field/Field'
import { Message } from '../../../shared/components/Message/Message'
import { registerUser } from '../api/customer'
import styles from './NewCustomerForm.module.css'
import type { RegisterUserRequest, User } from '../api/types'

interface FieldSpec {
  readonly label: string
  readonly inputMode?: 'numeric' | 'email'
}

const FIELDS: Record<'firstName' | 'lastName' | 'age' | 'email', FieldSpec> = {
  firstName: { label: 'First name' },
  lastName: { label: 'Last name' },
  age: { label: 'Age', inputMode: 'numeric' },
  email: { label: 'Email', inputMode: 'email' },
}

type Name = keyof typeof FIELDS
type Values = Record<Name, string>
type FieldErrors = Partial<Record<Name, string>>

const NAMES = Object.keys(FIELDS) as Name[]
const EMPTY: Values = { firstName: '', lastName: '', age: '', email: '' }

/** What was typed, as typed. What is empty is left out. The backend gives the id and checks the rest. */
function toRequest(values: Values): RegisterUserRequest {
  const request: RegisterUserRequest = {}
  for (const name of NAMES) {
    const text = values[name]
    if (text !== '') {
      request[name] = text
    }
  }
  return request
}

interface Rejection {
  fields: FieldErrors
  general?: string
}

const NO_REJECTION: Rejection = { fields: {} }

// Puts the backend's sentence for each field next to it; other sentences are for the whole form.
function toRejection(error: ApiError): Rejection {
  if (error.code === 'EMAIL_ALREADY_REGISTERED') {
    return { fields: { email: error.message } }
  }
  const fields: FieldErrors = {}
  const others: string[] = []
  for (const { field, message } of error.errors) {
    if (Object.hasOwn(EMPTY, field)) {
      const known = fields[field as Name]
      fields[field as Name] = known ? `${known} ${message}` : message
    } else {
      others.push(message)
    }
  }
  const general = error.errors.length > 0 ? others.join(' ') : error.message
  return { fields, general: general || undefined }
}

interface Props {
  readonly onCreated: (user: User) => void
}

export function NewCustomerForm({ onCreated }: Props) {
  const [values, setValues] = useState(EMPTY)
  const [sending, setSending] = useState(false)
  const [rejection, setRejection] = useState(NO_REJECTION)

  const change = (name: Name, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    setRejection((current) => ({ ...current, fields: { ...current.fields, [name]: undefined } }))
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    setRejection(NO_REJECTION)
    setSending(true)
    try {
      const created = await registerUser(toRequest(values))
      setValues(EMPTY)
      onCreated(created)
    } catch (error) {
      setRejection(toRejection(error as ApiError))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <p>Enter the details of the new customer.</p>
      <form onSubmit={submit} noValidate>
        {NAMES.map((name) => {
          const id = `customer-${name}`
          const error = rejection.fields[name]
          return (
            <Field key={name} controlId={id} label={FIELDS[name].label} error={error} reserveError stretch>
              <input
                id={id}
                name={name}
                value={values[name]}
                inputMode={FIELDS[name].inputMode}
                autoComplete="off"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId(id) : undefined}
                onChange={(event) => change(name, event.target.value)}
              />
            </Field>
          )
        })}
        {/* Always there, so the button does not move when a sentence appears. */}
        <div className={styles.general}>
          {rejection.general && (
            <Message tone="error" role="alert">
              {rejection.general}
            </Message>
          )}
        </div>
        <Button variant="primary" type="submit" disabled={sending}>
          {sending ? 'Creating…' : 'Create'}
        </Button>
      </form>
    </>
  )
}
