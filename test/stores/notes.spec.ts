import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useNotesStore } from '@/stores/notes'
import type { Note, TodoItem } from '@/types/note'

describe('Notes Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  describe('createNote', () => {
    it('creates a note with correct structure', () => {
      const store = useNotesStore()
      const note = store.createNote('Test Note')

      expect(note).toMatchObject({
        id: expect.any(String),
        title: 'Test Note',
        todos: [],
        createdAt: expect.any(Number),
        updatedAt: expect.any(Number)
      })
      expect(note.createdAt).toBe(note.updatedAt)
    })

    it('adds note to beginning of list', () => {
      const store = useNotesStore()
      const note1 = store.createNote('First')
      const note2 = store.createNote('Second')

      expect(store.notesList[0].id).toBe(note2.id)
      expect(store.notesList[1].id).toBe(note1.id)
    })

    it('creates note with default title when not provided', () => {
      const store = useNotesStore()
      const note = store.createNote()

      expect(note.title).toBe('Новая заметка')
    })
  })

  describe('updateNote', () => {
    it('updates note title', async () => {
      const store = useNotesStore()
      const note = store.createNote('Original')
      const originalUpdatedAt = note.updatedAt

      // Small delay to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10))
      
      store.updateNote(note.id, { title: 'Updated' })
      const updated = store.getNoteById(note.id)

      expect(updated?.title).toBe('Updated')
      expect(updated?.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt)
    })

    it('updates todos array', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      
      const newTodos: TodoItem[] = [
        { id: '1', text: 'Task 1', completed: false },
        { id: '2', text: 'Task 2', completed: true }
      ]

      store.updateNote(note.id, { todos: newTodos })
      const updated = store.getNoteById(note.id)

      expect(updated?.todos).toHaveLength(2)
      expect(updated?.todos[0].text).toBe('Task 1')
      expect(updated?.todos[1].completed).toBe(true)
    })

    it('does nothing for non-existent note', () => {
      const store = useNotesStore()
      const initialCount = store.notesList.length

      store.updateNote('non-existent-id', { title: 'Test' })

      expect(store.notesList.length).toBe(initialCount)
    })

    it('preserves createdAt timestamp', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      const originalCreatedAt = note.createdAt

      store.updateNote(note.id, { title: 'Updated' })
      const updated = store.getNoteById(note.id)

      expect(updated?.createdAt).toBe(originalCreatedAt)
    })
  })

  describe('deleteNote', () => {
    it('removes note from list', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      expect(store.notesList).toHaveLength(1)
      
      store.deleteNote(note.id)

      expect(store.notesList).toHaveLength(0)
    })

    it('does nothing for non-existent note', () => {
      const store = useNotesStore()
      store.createNote('Test')

      store.deleteNote('non-existent-id')

      expect(store.notesList).toHaveLength(1)
    })
  })

  describe('addTodoToNote', () => {
    it('adds todo to correct note', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      store.addTodoToNote(note.id, 'New Task')
      const updated = store.getNoteById(note.id)

      expect(updated?.todos).toHaveLength(1)
      expect(updated?.todos[0].text).toBe('New Task')
      expect(updated?.todos[0].completed).toBe(false)
      expect(updated?.todos[0].id).toBeDefined()
    })

    it('adds empty todo when text not provided', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      store.addTodoToNote(note.id)
      const updated = store.getNoteById(note.id)

      expect(updated?.todos[0].text).toBe('')
    })

    it('does nothing for non-existent note', () => {
      const store = useNotesStore()
      
      store.addTodoToNote('non-existent-id', 'Task')
      
      expect(store.notesList).toHaveLength(0)
    })
  })

  describe('updateTodoInNote', () => {
    it('toggles todo completion', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task')
      
      const todo = store.getNoteById(note.id)?.todos[0]
      expect(todo?.completed).toBe(false)

      store.updateTodoInNote(note.id, todo!.id, { completed: true })
      const updated = store.getNoteById(note.id)?.todos[0]

      expect(updated?.completed).toBe(true)
    })

    it('updates todo text', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Original')
      
      const todo = store.getNoteById(note.id)?.todos[0]
      
      store.updateTodoInNote(note.id, todo!.id, { text: 'Updated' })
      const updated = store.getNoteById(note.id)?.todos[0]

      expect(updated?.text).toBe('Updated')
    })

    it('does nothing for non-existent note', () => {
      const store = useNotesStore()
      
      store.updateTodoInNote('non-existent', 'todo-id', { completed: true })
      
      expect(store.notesList).toHaveLength(0)
    })

    it('does nothing for non-existent todo', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task')
      
      const originalTodo = store.getNoteById(note.id)?.todos[0]
      
      store.updateTodoInNote(note.id, 'non-existent-todo', { completed: true })
      const unchanged = store.getNoteById(note.id)?.todos[0]

      expect(unchanged?.completed).toBe(originalTodo?.completed)
    })
  })

  describe('deleteTodoFromNote', () => {
    it('removes todo from note', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task 1')
      store.addTodoToNote(note.id, 'Task 2')
      
      const todoId = store.getNoteById(note.id)?.todos[0].id!

      store.deleteTodoFromNote(note.id, todoId)
      const updated = store.getNoteById(note.id)

      expect(updated?.todos).toHaveLength(1)
      expect(updated?.todos[0].text).toBe('Task 2')
    })

    it('does nothing for non-existent note', () => {
      const store = useNotesStore()
      
      store.deleteTodoFromNote('non-existent', 'todo-id')
      
      expect(store.notesList).toHaveLength(0)
    })

    it('does nothing for non-existent todo', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task')

      store.deleteTodoFromNote(note.id, 'non-existent-todo')
      const unchanged = store.getNoteById(note.id)

      expect(unchanged?.todos).toHaveLength(1)
    })
  })

  describe('getters', () => {
    it('getNoteById returns correct note', () => {
      const store = useNotesStore()
      const note1 = store.createNote('Note 1')
      const note2 = store.createNote('Note 2')

      const found = store.getNoteById(note1.id)

      expect(found?.id).toBe(note1.id)
      expect(found?.title).toBe('Note 1')
    })

    it('getNoteById returns undefined for non-existent id', () => {
      const store = useNotesStore()
      
      const found = store.getNoteById('non-existent')

      expect(found).toBeUndefined()
    })

    it('getProgress calculates correctly', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task 1')
      store.addTodoToNote(note.id, 'Task 2')
      store.addTodoToNote(note.id, 'Task 3')
      
      const todos = store.getNoteById(note.id)?.todos!
      store.updateTodoInNote(note.id, todos[0].id, { completed: true })

      const progress = store.getProgress(note.id)

      expect(progress.total).toBe(3)
      expect(progress.completed).toBe(1)
      expect(progress.percentage).toBe(33)
    })

    it('getProgress returns zero for empty todos', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      const progress = store.getProgress(note.id)

      expect(progress.total).toBe(0)
      expect(progress.completed).toBe(0)
      expect(progress.percentage).toBe(0)
    })

    it('getCompletedCount returns correct count', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')
      store.addTodoToNote(note.id, 'Task 1')
      store.addTodoToNote(note.id, 'Task 2')
      
      const todos = store.getNoteById(note.id)?.todos!
      store.updateTodoInNote(note.id, todos[0].id, { completed: true })
      store.updateTodoInNote(note.id, todos[1].id, { completed: true })

      const count = store.getCompletedCount(note.id)

      expect(count).toBe(2)
    })
  })

  describe('persistence', () => {
    it('saves to localStorage', async () => {
      const store = useNotesStore()
      store.createNote('Test Note')

      // Wait for reactive storage to sync
      await new Promise(resolve => setTimeout(resolve, 50))

      const stored = localStorage.getItem('notes-app-data')
      expect(stored).toBeDefined()
      
      if (stored) {
        const parsed = JSON.parse(stored)
        expect(parsed).toHaveLength(1)
        expect(parsed[0].title).toBe('Test Note')
      }
    })

    it('loads from localStorage', async () => {
      // Pre-populate localStorage
      const testNote = {
        id: 'test-id',
        title: 'Persisted',
        todos: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      localStorage.setItem('notes-app-data', JSON.stringify([testNote]))

      // Create new store instance
      setActivePinia(createPinia())
      const store = useNotesStore()

      // Wait for storage to load
      await new Promise(resolve => setTimeout(resolve, 50))

      const loaded = store.getNoteById('test-id')
      expect(loaded?.title).toBe('Persisted')
    })

    it('handles corrupted localStorage data', () => {
      localStorage.setItem('notes-app-data', 'invalid json')

      const store = useNotesStore()

      expect(store.notesList).toHaveLength(0)
    })
  })

  describe('edge cases', () => {
    it('handles empty todos array', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      store.updateNote(note.id, { todos: [] })
      const updated = store.getNoteById(note.id)

      expect(updated?.todos).toEqual([])
    })

    it('normalizes invalid todo data', () => {
      const store = useNotesStore()
      const note = store.createNote('Test')

      const invalidTodos = [
        { id: '1', text: 123, completed: '' }, // wrong types - empty string coerces to false
        { text: 'no id' } // missing id
      ] as any

      store.updateNote(note.id, { todos: invalidTodos })
      const updated = store.getNoteById(note.id)

      expect(updated?.todos[0].text).toBe('')
      expect(updated?.todos[0].completed).toBe(false)
      expect(updated?.todos[1].id).toBeDefined()
    })
  })
})

