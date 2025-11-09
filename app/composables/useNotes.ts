import type { Note, TodoItem } from '@/types/note'
import { useStorage } from '@vueuse/core'

const STORAGE_KEY = 'notes-app-data'

const generateId = () => {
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
  createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now()
})

// Используем useStorage для автоматической синхронизации с localStorage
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

export const useNotes = () => {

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

  const updateNote = (id: string, updates: Partial<Note>) => {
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
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    }

    notesState.value = [
      ...notesState.value.slice(0, index),
      updatedNote,
      ...notesState.value.slice(index + 1)
    ]
  }

  const deleteNote = (id: string) => {
    notesState.value = notesState.value.filter(n => n.id !== id)
  }

  const getNoteById = (id: string): Note | undefined => {
    return notesState.value.find(n => n.id === id)
  }

  const addTodoToNote = (noteId: string, text: string = '') => {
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
  ) => {
    console.debug('[useNotes] updateTodoInNote called', { 
      noteId, 
      todoId, 
      updates 
    })

    const noteIndex = notesState.value.findIndex(n => n.id === noteId)
    if (noteIndex === -1) {
      console.debug('[useNotes] Note not found', { noteId })
      return
    }

    const note = notesState.value[noteIndex]
    if (!note) {
      console.debug('[useNotes] Note is null/undefined', { noteId, noteIndex })
      return
    }

    const todoIndex = note.todos.findIndex(t => t.id === todoId)
    if (todoIndex === -1) {
      console.debug('[useNotes] Todo not found', { noteId, todoId })
      return
    }

    const oldTodo = note.todos[todoIndex]
    const updatedTodos: TodoItem[] = note.todos.map((todo, idx) =>
      idx === todoIndex ? normalizeTodo({ ...todo, ...updates }) : todo
    )

    const updatedNote: Note = {
      ...note,
      todos: updatedTodos,
      updatedAt: Date.now()
    }

    console.debug('[useNotes] Todo updated successfully', { 
      noteId, 
      todoId,
      oldTodo,
      newTodo: updatedTodos[todoIndex],
      updates
    })

    notesState.value = [
      ...notesState.value.slice(0, noteIndex),
      updatedNote,
      ...notesState.value.slice(noteIndex + 1)
    ]
  }

  const deleteTodoFromNote = (noteId: string, todoId: string) => {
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

  return {
    notes: readonly(notesState),
    createNote,
    updateNote,
    deleteNote,
    getNoteById,
    addTodoToNote,
    updateTodoInNote,
    deleteTodoFromNote
  }
}
