import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'
import type { Note, TodoItem, NoteProgress } from '@/types/note'

const STORAGE_KEY = 'notes-app-data'
const CATEGORIES_STORAGE_KEY = 'notes-app-categories'

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const normalizeTodo = (
  raw: TodoItem | (Partial<TodoItem> & { id?: string })
): TodoItem => ({
  id: raw.id ?? generateId(),
  text: typeof raw.text === 'string' ? raw.text : '',
  completed: Boolean(raw.completed)
})

const normalizeNote = (
  raw: Note | (Partial<Note> & { id?: string })
): Note => ({
  id: raw.id ?? generateId(),
  title: typeof raw.title === 'string' ? raw.title : '',
  todos: Array.isArray(raw.todos) ? raw.todos.map(normalizeTodo) : [],
  category: typeof raw.category === 'string' ? raw.category : undefined,
  createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now()
})

export const useNotesStore = defineStore('notes', () => {
  // State
  const notesState = useStorage<Note[]>(STORAGE_KEY, [], undefined, {
    serializer: {
      read: (v: string) => {
        try {
          const parsed = JSON.parse(v)
          return Array.isArray(parsed) ? parsed.map(normalizeNote) : []
        } catch {
          return []
        }
      },
      write: (v: Note[]) => JSON.stringify(v)
    }
  })

  const categoriesState = useStorage<string[]>(CATEGORIES_STORAGE_KEY, [], undefined, {
    serializer: {
      read: (v: string) => {
        try {
          const parsed = JSON.parse(v)
          return Array.isArray(parsed) ? parsed.filter(c => typeof c === 'string') : []
        } catch {
          return []
        }
      },
      write: (v: string[]) => JSON.stringify(v)
    }
  })

  // Getters
  const notesList = computed(() => notesState.value)
  
  const getNoteById = computed(() => {
    return (id: string): Note | undefined => {
      return notesState.value.find(n => n.id === id)
    }
  })

  const getProgress = computed(() => {
    return (noteId: string): NoteProgress => {
      const note = notesState.value.find(n => n.id === noteId)
      if (!note) {
        return { total: 0, completed: 0, percentage: 0 }
      }
      const total = note.todos.length
      const completed = note.todos.filter(t => t.completed).length
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
      return { total, completed, percentage }
    }
  })

  const getCompletedCount = computed(() => {
    return (noteId: string): number => {
      const note = notesState.value.find(n => n.id === noteId)
      return note ? note.todos.filter(t => t.completed).length : 0
    }
  })

  const availableCategories = computed(() => {
    // Get all unique categories from notes
    const usedCategories = new Set(
      notesState.value
        .map(n => n.category)
        .filter((c): c is string => typeof c === 'string')
    )
    
    // Combine with stored categories and return unique sorted list
    const allCategories = new Set([...categoriesState.value, ...usedCategories])
    return Array.from(allCategories).sort()
  })

  // Actions
  const createNote = (title: string = 'Новая заметка'): Note => {
    const timestamp = Date.now()
    const newNote: Note = {
      id: generateId(),
      title,
      todos: [],
      createdAt: timestamp,
      updatedAt: timestamp
    }
    notesState.value = [newNote, ...notesState.value]
    return newNote
  }

  const updateNote = (id: string, updates: Partial<Note>): void => {
    const index = notesState.value.findIndex(n => n.id === id)
    if (index === -1) return

    const existing = notesState.value[index]
    if (!existing) return

    const updatedNote: Note = {
      id: existing.id,
      title: updates.title ?? existing.title,
      todos: updates.todos
        ? updates.todos.map(normalizeTodo)
        : existing.todos,
      category: updates.category !== undefined ? updates.category : existing.category,
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    }

    notesState.value = [
      ...notesState.value.slice(0, index),
      updatedNote,
      ...notesState.value.slice(index + 1)
    ]
  }

  const deleteNote = (id: string): void => {
    notesState.value = notesState.value.filter(n => n.id !== id)
  }

  const addTodoToNote = (noteId: string, text: string = ''): void => {
    const noteIndex = notesState.value.findIndex(n => n.id === noteId)
    if (noteIndex === -1) return

    const note = notesState.value[noteIndex]
    if (!note) return

    const newTodo: TodoItem = {
      id: generateId(),
      text,
      completed: false
    }

    const updatedNote: Note = {
      ...note,
      todos: [...note.todos, newTodo],
      updatedAt: Date.now()
    }

    notesState.value = [
      ...notesState.value.slice(0, noteIndex),
      updatedNote,
      ...notesState.value.slice(noteIndex + 1)
    ]
  }

  const updateTodoInNote = (
    noteId: string,
    todoId: string,
    updates: Partial<TodoItem>
  ): void => {
    const noteIndex = notesState.value.findIndex(n => n.id === noteId)
    if (noteIndex === -1) return

    const note = notesState.value[noteIndex]
    if (!note) return

    const todoIndex = note.todos.findIndex(t => t.id === todoId)
    if (todoIndex === -1) return

    const updatedTodos: TodoItem[] = note.todos.map((todo, idx) =>
      idx === todoIndex ? normalizeTodo({ ...todo, ...updates }) : todo
    )

    const updatedNote: Note = {
      ...note,
      todos: updatedTodos,
      updatedAt: Date.now()
    }

    notesState.value = [
      ...notesState.value.slice(0, noteIndex),
      updatedNote,
      ...notesState.value.slice(noteIndex + 1)
    ]
  }

  const deleteTodoFromNote = (noteId: string, todoId: string): void => {
    const noteIndex = notesState.value.findIndex(n => n.id === noteId)
    if (noteIndex === -1) return

    const note = notesState.value[noteIndex]
    if (!note) return

    const updatedTodos = note.todos.filter(t => t.id !== todoId)
    if (updatedTodos.length === note.todos.length) return

    const updatedNote: Note = {
      ...note,
      todos: updatedTodos,
      updatedAt: Date.now()
    }

    notesState.value = [
      ...notesState.value.slice(0, noteIndex),
      updatedNote,
      ...notesState.value.slice(noteIndex + 1)
    ]
  }

  const addCategory = (name: string): void => {
    const trimmedName = name.trim()
    if (!trimmedName) return
    
    if (!categoriesState.value.includes(trimmedName)) {
      categoriesState.value = [...categoriesState.value, trimmedName].sort()
    }
  }

  const removeCategory = (name: string): void => {
    categoriesState.value = categoriesState.value.filter(c => c !== name)
  }

  return {
    // State
    notes: readonly(notesState),
    categories: readonly(categoriesState),
    // Getters
    notesList,
    getNoteById,
    getProgress,
    getCompletedCount,
    availableCategories,
    // Actions
    createNote,
    updateNote,
    deleteNote,
    addTodoToNote,
    updateTodoInNote,
    deleteTodoFromNote,
    addCategory,
    removeCategory
  }
})

