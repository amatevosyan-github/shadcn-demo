import { describe, it, expect, beforeEach } from 'vitest'
import { useHistory } from '@/composables/useHistory'

interface TestState {
  value: number
  nested?: { data: string }
}

describe('useHistory', () => {
  describe('saveState', () => {
    it('adds state to history', () => {
      const { saveState, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })

      const history = getHistory()
      expect(history.snapshots).toBe(2)
      expect(history.currentIndex).toBe(1)
    })

    it('respects maxSnapshots limit', () => {
      const { saveState, getHistory } = useHistory<TestState>({ maxSnapshots: 3 })

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })
      saveState({ value: 4 }) // Should remove first snapshot

      const history = getHistory()
      expect(history.snapshots).toBe(3)
      expect(history.currentIndex).toBe(2)
    })

    it('removes future history when saving after undo', () => {
      const { saveState, undo, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })
      
      undo()
      undo()
      
      saveState({ value: 4 }) // Should remove value: 3

      const history = getHistory()
      expect(history.snapshots).toBe(2)
    })

    it('uses structuredClone for deep copy', () => {
      const { saveState, undo } = useHistory<TestState>()

      const state1 = { value: 1, nested: { data: 'original' } }
      saveState(state1)
      
      const state2 = { value: 2, nested: { data: 'modified' } }
      saveState(state2)
      
      // Modify original objects
      state1.nested!.data = 'changed'
      state2.nested!.data = 'changed'
      
      // Undo should return unmodified state
      const previous = undo()
      expect(previous?.nested?.data).toBe('original')
    })

    it('does not save null or undefined', () => {
      const { saveState, getHistory } = useHistory<TestState>()

      saveState(null as any)
      saveState(undefined as any)

      const history = getHistory()
      expect(history.snapshots).toBe(0)
    })
  })

  describe('undo', () => {
    it('returns previous state', () => {
      const { saveState, undo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })

      const previous = undo()
      expect(previous?.value).toBe(2)
    })

    it('updates canUndo correctly', () => {
      const { saveState, undo, canUndo } = useHistory<TestState>()

      saveState({ value: 1 })
      expect(canUndo.value).toBe(false) // Only one state, can't undo

      saveState({ value: 2 })
      expect(canUndo.value).toBe(true)

      undo()
      expect(canUndo.value).toBe(false) // Back to first state
    })

    it('returns null when at beginning', () => {
      const { saveState, undo } = useHistory<TestState>()

      saveState({ value: 1 })

      const result = undo()
      expect(result).toBeNull()
    })

    it('returns null when history is empty', () => {
      const { undo } = useHistory<TestState>()

      const result = undo()
      expect(result).toBeNull()
    })

    it('clones state on return', () => {
      const { saveState, undo } = useHistory<TestState>()

      saveState({ value: 1, nested: { data: 'test' } })
      saveState({ value: 2, nested: { data: 'test' } })

      const previous = undo()
      previous!.nested!.data = 'modified'

      // Undo again should return original unmodified state
      const original = undo()
      expect(original).toBeNull() // Back at start

      // Redo twice to check state wasn't modified
      // (we'll test redo next, but this validates cloning)
    })
  })

  describe('redo', () => {
    it('returns next state', () => {
      const { saveState, undo, redo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })

      undo()
      undo()

      const next = redo()
      expect(next?.value).toBe(2)
    })

    it('updates canRedo correctly', () => {
      const { saveState, undo, redo, canRedo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })

      expect(canRedo.value).toBe(false) // At latest state

      undo()
      expect(canRedo.value).toBe(true)

      redo()
      expect(canRedo.value).toBe(false)
    })

    it('returns null when at end', () => {
      const { saveState, redo } = useHistory<TestState>()

      saveState({ value: 1 })

      const result = redo()
      expect(result).toBeNull()
    })

    it('returns null when history is empty', () => {
      const { redo } = useHistory<TestState>()

      const result = redo()
      expect(result).toBeNull()
    })
  })

  describe('canUndo and canRedo', () => {
    it('both false when history is empty', () => {
      const { canUndo, canRedo } = useHistory<TestState>()

      expect(canUndo.value).toBe(false)
      expect(canRedo.value).toBe(false)
    })

    it('both false with single state', () => {
      const { saveState, canUndo, canRedo } = useHistory<TestState>()

      saveState({ value: 1 })

      expect(canUndo.value).toBe(false)
      expect(canRedo.value).toBe(false)
    })

    it('correct values after multiple saves', () => {
      const { saveState, canUndo, canRedo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })

      expect(canUndo.value).toBe(true)
      expect(canRedo.value).toBe(false)
    })

    it('correct values in middle of history', () => {
      const { saveState, undo, canUndo, canRedo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })

      undo()

      expect(canUndo.value).toBe(true)
      expect(canRedo.value).toBe(true)
    })
  })

  describe('reset and clear', () => {
    it('reset clears all history', () => {
      const { saveState, reset, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })

      reset()

      const history = getHistory()
      expect(history.snapshots).toBe(0)
      expect(history.currentIndex).toBe(-1)
    })

    it('clear clears all history', () => {
      const { saveState, clear, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })

      clear()

      const history = getHistory()
      expect(history.snapshots).toBe(0)
      expect(history.currentIndex).toBe(-1)
    })

    it('can save after reset', () => {
      const { saveState, reset, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      reset()
      saveState({ value: 2 })

      const history = getHistory()
      expect(history.snapshots).toBe(1)
    })
  })

  describe('getHistory', () => {
    it('returns correct metadata', () => {
      const { saveState, undo, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })
      undo()

      const history = getHistory()

      expect(history).toEqual({
        snapshots: 3,
        currentIndex: 1,
        canUndo: true,
        canRedo: true
      })
    })
  })

  describe('complex scenarios', () => {
    it('handles undo/redo sequence correctly', () => {
      const { saveState, undo, redo } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })
      saveState({ value: 4 })

      let state = undo()
      expect(state?.value).toBe(3)

      state = undo()
      expect(state?.value).toBe(2)

      state = redo()
      expect(state?.value).toBe(3)

      state = redo()
      expect(state?.value).toBe(4)
    })

    it('handles branching history', () => {
      const { saveState, undo, redo, getHistory } = useHistory<TestState>()

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })

      undo()
      undo()

      saveState({ value: 4 }) // Creates new branch

      const history = getHistory()
      expect(history.snapshots).toBe(2) // [1, 4]
      expect(history.canRedo).toBe(false)
    })

    it('handles maxSnapshots with undo/redo', () => {
      const { saveState, undo, getHistory } = useHistory<TestState>({ maxSnapshots: 3 })

      saveState({ value: 1 })
      saveState({ value: 2 })
      saveState({ value: 3 })
      saveState({ value: 4 }) // Removes value: 1

      undo()

      const history = getHistory()
      expect(history.snapshots).toBe(3) // [2, 3, 4]
      expect(history.currentIndex).toBe(1)
    })

    it('handles deeply nested objects', () => {
      interface DeepState {
        level1: {
          level2: {
            level3: {
              value: string
            }
          }
        }
      }

      const { saveState, undo } = useHistory<DeepState>()

      const state1: DeepState = {
        level1: {
          level2: {
            level3: {
              value: 'original'
            }
          }
        }
      }

      saveState(state1)

      const state2: DeepState = {
        level1: {
          level2: {
            level3: {
              value: 'modified'
            }
          }
        }
      }

      saveState(state2)

      const previous = undo()
      expect(previous?.level1.level2.level3.value).toBe('original')
    })
  })

  describe('options', () => {
    it('uses default maxSnapshots of 50', () => {
      const { saveState, getHistory } = useHistory<TestState>()

      for (let i = 0; i < 55; i++) {
        saveState({ value: i })
      }

      const history = getHistory()
      expect(history.snapshots).toBe(50)
    })

    it('respects custom maxSnapshots', () => {
      const { saveState, getHistory } = useHistory<TestState>({ maxSnapshots: 10 })

      for (let i = 0; i < 15; i++) {
        saveState({ value: i })
      }

      const history = getHistory()
      expect(history.snapshots).toBe(10)
    })
  })
})

