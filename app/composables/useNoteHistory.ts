import type { Note } from '@/types/note'
import { useHistory } from './useHistory'

export const useNoteHistory = () => {
  const { saveState, undo, redo, canUndo, canRedo, reset, clear, getHistory } = 
    useHistory<Note>({ maxSnapshots: 50 })

  const saveSnapshot = (note: Note): void => {
    saveState(note)
  }

  const undoNote = (): Note | null => {
    return undo()
  }

  const redoNote = (): Note | null => {
    return redo()
  }

  return {
    saveSnapshot,
    undoNote,
    redoNote,
    canUndo,
    canRedo,
    reset,
    clear,
    getHistory
  }
}

