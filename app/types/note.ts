export interface TodoItem {
  id: string
  text: string
  completed: boolean
}

export interface Note {
  id: string
  title: string
  todos: TodoItem[]
  category?: string
  createdAt: number
  updatedAt: number
}

export interface NoteState {
  notes: Note[]
}

export type NoteStatus = 'all' | 'new' | 'in-progress' | 'completed'
export type TodoFilterStatus = 'all' | 'active' | 'completed'

export interface NoteFilters {
  searchQuery: string
  status: NoteStatus
  category: string | null
}

export interface TodoFilters {
  status: TodoFilterStatus
}

export interface NoteProgress {
  total: number
  completed: number
  percentage: number
}

// Type guards
export const isTodoItem = (item: any): item is TodoItem => {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'string' &&
    typeof item.text === 'string' &&
    typeof item.completed === 'boolean'
  )
}

export const isNote = (note: any): note is Note => {
  return (
    typeof note === 'object' &&
    note !== null &&
    typeof note.id === 'string' &&
    typeof note.title === 'string' &&
    Array.isArray(note.todos) &&
    typeof note.createdAt === 'number' &&
    typeof note.updatedAt === 'number'
  )
}


