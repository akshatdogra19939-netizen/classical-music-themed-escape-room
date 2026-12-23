import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import './RoomsPage.css'
import rooms from '../data/rooms.js'
import { useGameProgress } from '../progress/useGameProgress'
import SaveWarning from '../components/SaveWarning'

function RoomsPage() {
  const { canSave, isRoomUnlocked, isSolved, reset } = useGameProgress()
  const [showConfirmation, setShowConfirmation] = useState(false)
  const cancelButtonRef = useRef(null)
  const resetButtonRef = useRef(null)
  const confirmationRef = useRef(null)

  const closeConfirmation = useCallback(() => {
    confirmationRef.current?.close()
    setShowConfirmation(false)
    resetButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!showConfirmation) {
      return
    }

    const dialog = confirmationRef.current
    dialog.showModal()
    cancelButtonRef.current?.focus()
    return () => dialog.close()
  }, [showConfirmation])

  const upNextRoom = rooms.find(
    (room) => isRoomUnlocked(room.id) && !(room.exit && isSolved(room.exit)),
  )

  return (
    <main className="rooms-grid-container">
      <header className="rooms-page-header">
        <button
          type="button"
          className="reset-progress-button"
          ref={resetButtonRef}
          aria-haspopup="dialog"
          aria-expanded={showConfirmation}
          aria-controls={showConfirmation ? 'reset-confirmation' : undefined}
          onClick={() => setShowConfirmation(true)}
        >
          Reset progress
        </button>
        {showConfirmation ? (
          <dialog
            id="reset-confirmation"
            className="reset-confirmation"
            ref={confirmationRef}
            aria-labelledby="reset-confirmation-title"
            aria-describedby="reset-confirmation-description"
            onCancel={(event) => {
              event.preventDefault()
              closeConfirmation()
            }}
          >
            <p id="reset-confirmation-title">Are you sure?</p>
            <p id="reset-confirmation-description">
              This will clear all your progress.
            </p>
            <div className="reset-confirmation-actions">
              <button
                type="button"
                onClick={() => {
                  reset()
                  closeConfirmation()
                }}
              >
                Reset
              </button>
              <button
                type="button"
                ref={cancelButtonRef}
                onClick={closeConfirmation}
              >
                Cancel
              </button>
            </div>
          </dialog>
        ) : null}
      </header>
      <h1>Select a Room</h1>
      <SaveWarning canSave={canSave} />
      <div className="rooms-grid">
        {rooms.map((room, index) => {
          const unlocked = isRoomUnlocked(room.id)
          const isUpNext = room.id === upNextRoom?.id
          const escaped = room.exit ? isSolved(room.exit) : false
          const cardContent = (
            <>
              <div className="room-card-image">
                {isUpNext && <span className="up-next-badge">Up next</span>}
                <img
                  src={room.cardImage}
                  alt=""
                  loading={index < 3 ? 'eager' : 'lazy'}
                  width="600"
                  height="600"
                />
              </div>
              <p className="room-card-level">Level {index + 1}</p>
              <h2>{room.title}</h2>
              <p id={`${room.id}-description`}>{room.description}</p>
              {!unlocked ? (
                <span className="enter-room-btn">
                  Locked <span aria-hidden="true">🔒</span>
                </span>
              ) : escaped ? (
                <span className="enter-room-btn">
                  Escaped <span aria-hidden="true">✅</span>
                </span>
              ) : (
                <span className="enter-room-btn">
                  Enter <span aria-hidden="true">➔</span>
                </span>
              )}
            </>
          )

          return unlocked ? (
            <Link
              to={`/rooms/${room.id}`}
              className={`room-card${isUpNext ? ' room-card-up-next' : ''}`}
              key={room.id}
              aria-label={
                isUpNext
                  ? `Enter ${room.title}, Up next`
                  : escaped
                    ? `${room.title}, Escaped`
                    : `Enter ${room.title}`
              }
              aria-describedby={`${room.id}-description`}
            >
              {cardContent}
            </Link>
          ) : (
            <div
              className="room-card room-card-locked"
              key={room.id}
              role="group"
              aria-label={`${room.title}, Locked`}
            >
              {cardContent}
            </div>
          )
        })}
      </div>
    </main>
  )
}

export default RoomsPage
