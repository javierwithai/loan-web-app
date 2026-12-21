import { Button } from '../../../shared/components/Button/Button'
import { Modal } from '../../../shared/components/Modal/Modal'
import styles from './RetireDialog.module.css'

interface Props {
  readonly code: string
  readonly open: boolean
  readonly sending: boolean
  readonly onConfirm: () => void
  readonly onClose: () => void
}

export function RetireDialog({ code, open, sending, onConfirm, onClose }: Props) {
  return (
    <Modal title={`Retire ${code}?`} confirmation open={open} onClose={onClose}>
      <p>This cannot be undone.</p>
      <div className={styles.answers}>
        {/* First, so the popup opens with the focus on the harmless answer. */}
        <button type="button" disabled={sending} onClick={onClose}>
          Cancel
        </button>
        <Button variant="destructive" disabled={sending} onClick={onConfirm}>
          Yes, retire
        </Button>
      </div>
    </Modal>
  )
}
