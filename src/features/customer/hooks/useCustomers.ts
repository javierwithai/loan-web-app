import { useState } from 'react'
import type { User } from '../api/types'

/**
 * The customers known to the app, and the one chosen. No endpoint lists users, so the list only holds those created
 * here. The list lives in the customer panel, which stays mounted when the user moves to another panel.
 */
export function useCustomers() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedId, setSelectedId] = useState<number>()

  /** Adds a customer and chooses them. */
  function add(user: User) {
    setUsers((current) => [...current, user])
    setSelectedId(user.id)
  }

  return { users, selected: users.find((user) => user.id === selectedId), select: setSelectedId, add }
}
