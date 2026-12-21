import { Card } from '../../../shared/components/Card/Card'
import { Facts } from '../../../shared/components/Facts/Facts'
import { Message } from '../../../shared/components/Message/Message'
import { formatCents, formatDate } from '../../../shared/format'
import type { User } from '../api/types'
import type { LoadState } from '../hooks/useLoad'

export function CustomerDetails({ data: user, error }: Readonly<LoadState<User>>) {
  if (error) {
    return (
      <Message tone="error" role="alert">
        {error}
      </Message>
    )
  }
  if (!user) {
    return <p role="status">Loading your details…</p>
  }

  return (
    <Card title={`Welcome, ${user.firstName} ${user.lastName}`} prominent>
      <Facts>
        <div>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{user.age}</dd>
        </div>
        <div>
          <dt>Credit limit</dt>
          <dd>{formatCents(user.creditLimit)}</dd>
        </div>
        <div>
          <dt>Registered (UTC)</dt>
          <dd>{formatDate(user.createdAt.slice(0, 10))}</dd>
        </div>
      </Facts>
    </Card>
  )
}
