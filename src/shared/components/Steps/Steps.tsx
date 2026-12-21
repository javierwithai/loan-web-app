import styles from './Steps.module.css'

interface Props {
  /** The name of each step, in order. */
  readonly steps: readonly string[]
  /** The index of the step being done. */
  readonly current: number
}

function stateOf(index: number, current: number) {
  if (index === current) {
    return 'current'
  }
  return index < current ? 'done' : 'pending'
}

/** Where the user is in a task of several steps: numbered circles joined by arrows. */
export function Steps({ steps, current }: Props) {
  return (
    <ol className={styles.steps}>
      {steps.map((name, index) => {
        const state = stateOf(index, current)
        return (
          <li key={name} className={styles[state]} aria-current={state === 'current' ? 'step' : undefined}>
            <span className={styles.number}>{index + 1}</span>
            {name}
            {state === 'done' && <span className={styles.spoken}> (done)</span>}
          </li>
        )
      })}
    </ol>
  )
}
