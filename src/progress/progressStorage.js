export const PROGRESS_STORAGE_KEY = 'classical-music-escape-room-progress'
export const PROGRESS_VERSION = 1

function isSavedProgress(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    value.version === PROGRESS_VERSION &&
    Array.isArray(value.solvedPuzzleIds) &&
    value.solvedPuzzleIds.every((puzzleId) => typeof puzzleId === 'string')
  )
}

export function loadSolvedPuzzleIds(storage) {
  try {
    const store = storage ?? globalThis.localStorage
    const saved = store.getItem(PROGRESS_STORAGE_KEY)

    if (!saved) {
      return []
    }

    const parsed = JSON.parse(saved)

    if (!isSavedProgress(parsed)) {
      return []
    }

    return [...new Set(parsed.solvedPuzzleIds)]
  } catch {
    return []
  }
}

export function saveSolvedPuzzleIds(solvedPuzzleIds, storage) {
  try {
    const store = storage ?? globalThis.localStorage
    const saved = store.getItem(PROGRESS_STORAGE_KEY)
    let parsed

    try {
      parsed = JSON.parse(saved)
    } catch {
      // Invalid JSON contains no progress we can preserve.
    }

    if (
      typeof parsed?.version === 'number' &&
      parsed.version > PROGRESS_VERSION
    ) {
      return false
    }

    store.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: PROGRESS_VERSION,
        solvedPuzzleIds,
      }),
    )
    return true
  } catch {
    // The game keeps working in memory if storage is blocked or full.
    return false
  }
}
