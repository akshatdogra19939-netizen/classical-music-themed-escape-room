import { useRef } from 'react'
import styles from './PuzzleModal.module.css'

function PuzzleModal({
  label,
  open,
  onClose,
  children,
  closeLabel = 'Close puzzle',
  size,
}) {
  const startedOnOverlay = useRef(false)

  if (!open) {
    return null
  }

  return (
    <div
      className={styles.modalOverlay}
      onPointerDown={(event) => {
        startedOnOverlay.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (startedOnOverlay.current && event.target === event.currentTarget) {
          onClose()
        }

        startedOnOverlay.current = false
      }}
    >
      <div
        className={styles.modalContent}
        aria-label={label}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.modalHeader}>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label={closeLabel}
          >
            ×
          </button>
        </div>

        <div
          className={
            size === 'small'
              ? `${styles.modalBody} ${styles.small}`
              : styles.modalBody
          }
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export default PuzzleModal
