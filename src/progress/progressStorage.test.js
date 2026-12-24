import { describe, it, expect } from 'vitest'
import {
  loadSolvedPuzzleIds,
  PROGRESS_STORAGE_KEY,
  PROGRESS_VERSION,
  saveSolvedPuzzleIds,
} from './progressStorage'

function createStorage(initialValue) {
  let stored = initialValue

  return {
    getItem(key) {
      return key === PROGRESS_STORAGE_KEY ? stored : null
    },
    setItem(key, value) {
      if (key === PROGRESS_STORAGE_KEY) {
        stored = value
      }
    },
    getStored() {
      return stored
    },
  }
}

function savedProgress(overrides = {}) {
  return JSON.stringify({
    version: PROGRESS_VERSION,
    solvedPuzzleIds: ['key-signature'],
    ...overrides,
  })
}

describe('loadSolvedPuzzleIds', () => {
  it('returns an empty list when nothing has been saved', () => {
    const storage = createStorage(undefined)

    expect(loadSolvedPuzzleIds(storage)).toEqual([])
  })

  it('loads the solved puzzle IDs from a valid save', () => {
    const storage = createStorage(savedProgress())

    expect(loadSolvedPuzzleIds(storage)).toEqual(['key-signature'])
  })

  it('removes duplicate puzzle IDs from a save', () => {
    const storage = createStorage(
      savedProgress({ solvedPuzzleIds: ['key-signature', 'key-signature'] }),
    )

    expect(loadSolvedPuzzleIds(storage)).toEqual(['key-signature'])
  })

  it('starts fresh when the saved data is not valid JSON', () => {
    const storage = createStorage('oops')

    expect(loadSolvedPuzzleIds(storage)).toEqual([])
  })

  it.each([
    ['null', JSON.stringify(null)],
    ['an array', JSON.stringify(['key-signature'])],
    ['a string', JSON.stringify('key-signature')],
    ['a number', JSON.stringify(1)],
    ['a missing version', JSON.stringify({ solvedPuzzleIds: [] })],
    ['a different version', savedProgress({ version: PROGRESS_VERSION + 1 })],
    ['missing solvedPuzzleIds', JSON.stringify({ version: PROGRESS_VERSION })],
    [
      'a non-array solvedPuzzleIds',
      savedProgress({ solvedPuzzleIds: 'key-signature' }),
    ],
    ['a non-string puzzle ID', savedProgress({ solvedPuzzleIds: [123] })],
  ])('starts fresh when the save contains %s', (_label, value) => {
    const storage = createStorage(value)

    expect(loadSolvedPuzzleIds(storage)).toEqual([])
  })

  it('starts fresh when reading storage throws', () => {
    const storage = {
      getItem() {
        throw new Error('Storage is blocked')
      },
    }

    expect(loadSolvedPuzzleIds(storage)).toEqual([])
  })
})

describe('saveSolvedPuzzleIds', () => {
  it('saves a versioned list under the progress key', () => {
    const storage = createStorage(undefined)

    expect(
      saveSolvedPuzzleIds(['key-signature', 'piano-scales'], storage),
    ).toBe(true)

    expect(JSON.parse(storage.getStored())).toEqual({
      version: PROGRESS_VERSION,
      solvedPuzzleIds: ['key-signature', 'piano-scales'],
    })
    expect(JSON.parse(storage.getStored())).toHaveProperty('version', 1)
  })

  it('round-trips through loadSolvedPuzzleIds', () => {
    const storage = createStorage(undefined)

    saveSolvedPuzzleIds(['key-signature'], storage)

    expect(loadSolvedPuzzleIds(storage)).toEqual(['key-signature'])
  })

  it('saves an empty list after a reset', () => {
    const storage = createStorage(savedProgress())

    saveSolvedPuzzleIds([], storage)

    expect(loadSolvedPuzzleIds(storage)).toEqual([])
  })

  it('returns false when writing storage fails', () => {
    const storage = {
      setItem() {
        throw new Error('Storage is full')
      },
    }

    expect(saveSolvedPuzzleIds(['key-signature'], storage)).toBe(false)
  })
})

describe('saving across game versions', () => {
  it('leaves a newer save untouched and reports that saving failed', () => {
    const newerSave = savedProgress({ version: PROGRESS_VERSION + 1 })
    const storage = createStorage(newerSave)

    expect(saveSolvedPuzzleIds([], storage)).toBe(false)
    expect(storage.getStored()).toBe(newerSave)
  })

  it('updates a save with the current version', () => {
    const storage = createStorage(savedProgress())

    expect(saveSolvedPuzzleIds(['piano-scales'], storage)).toBe(true)
    expect(JSON.parse(storage.getStored())).toEqual({
      version: PROGRESS_VERSION,
      solvedPuzzleIds: ['piano-scales'],
    })
  })

  it('replaces invalid JSON', () => {
    const storage = createStorage('oops')

    expect(saveSolvedPuzzleIds(['key-signature'], storage)).toBe(true)
    expect(JSON.parse(storage.getStored())).toEqual({
      version: PROGRESS_VERSION,
      solvedPuzzleIds: ['key-signature'],
    })
  })
})
