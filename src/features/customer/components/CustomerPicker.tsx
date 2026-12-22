import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { Field } from '../../../shared/components/Field/Field'
import { Select } from '../../../shared/components/Select/Select'
import type { User } from '../api/types'

interface Props {
  readonly users: readonly User[]
  readonly selectedId?: number
  readonly onSelect: (id: number) => void
  readonly onNew: () => void
}

/** The selector of the customer and the button to create one, as one group: a card like the others. */
export function CustomerPicker({ users, selectedId, onSelect, onNew }: Props) {
  return (
    <Card
      title="Customers"
      action={
        <Button variant="primary" onClick={onNew}>
          New customer
        </Button>
      }
    >
      <Field controlId="customer-select" label="Customer">
        <Select
          id="customer-select"
          options={users.map((user) => ({ value: String(user.id), label: `${user.firstName} ${user.lastName}` }))}
          value={selectedId === undefined ? undefined : String(selectedId)}
          placeholder="No customers yet"
          disabled={users.length === 0}
          onChange={(value) => onSelect(Number(value))}
        />
      </Field>
    </Card>
  )
}
