import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import NoteCard from '@/components/notes/NoteCard.vue'
import type { Note } from '@/types/note'

// Mock lucide-vue-next icons
vi.mock('lucide-vue-next', () => ({
  Trash2: { name: 'Trash2', render: () => null },
  Edit: { name: 'Edit', render: () => null },
  Check: { name: 'Check', render: () => null }
}))

const createMockNote = (overrides?: Partial<Note>): Note => ({
  id: 'test-note-1',
  title: 'Test Note',
  todos: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides
})

describe('NoteCard', () => {
  describe('rendering', () => {
    it('renders note title correctly', () => {
      const note = createMockNote({ title: 'My Test Note' })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('My Test Note')
    })

    it('renders "Без названия" for empty title', () => {
      const note = createMockNote({ title: '' })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('Без названия')
    })

    it('renders formatted date', () => {
      const timestamp = new Date('2025-11-08T12:00:00').getTime()
      const note = createMockNote({ updatedAt: timestamp })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toMatch(/\d{2}\.\d{2}\.\d{4}/)
    })

    it('renders todos preview (max 3)', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Todo 1', completed: false },
          { id: '2', text: 'Todo 2', completed: true },
          { id: '3', text: 'Todo 3', completed: false },
          { id: '4', text: 'Todo 4', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('Todo 1')
      expect(wrapper.text()).toContain('Todo 2')
      expect(wrapper.text()).toContain('Todo 3')
      expect(wrapper.text()).not.toContain('Todo 4')
    })

    it('shows remaining todos count', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Todo 1', completed: false },
          { id: '2', text: 'Todo 2', completed: false },
          { id: '3', text: 'Todo 3', completed: false },
          { id: '4', text: 'Todo 4', completed: false },
          { id: '5', text: 'Todo 5', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('+2 задач')
    })

    it('renders "Нет задач" for empty todos', () => {
      const note = createMockNote({ todos: [] })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('Нет задач')
    })

    it('renders progress bar when todos exist', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Todo 1', completed: true },
          { id: '2', text: 'Todo 2', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('Прогресс')
      expect(wrapper.text()).toContain('1 / 2')
    })

    it('does not render progress bar for empty todos', () => {
      const note = createMockNote({ todos: [] })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).not.toContain('Прогресс')
    })
  })

  describe('snapshots', () => {
    it('matches snapshot with todos', () => {
      const fixedTimestamp = new Date('2025-11-08T12:00:00').getTime()
      const note = createMockNote({
        title: 'Snapshot Note',
        createdAt: fixedTimestamp,
        updatedAt: fixedTimestamp,
        todos: [
          { id: '1', text: 'Task 1', completed: false },
          { id: '2', text: 'Task 2', completed: true }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.html()).toMatchSnapshot()
    })

    it('matches snapshot with empty todos', () => {
      const fixedTimestamp = new Date('2025-11-08T12:00:00').getTime()
      const note = createMockNote({
        title: 'Empty Note',
        createdAt: fixedTimestamp,
        updatedAt: fixedTimestamp,
        todos: []
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.html()).toMatchSnapshot()
    })
  })

  describe('interactions', () => {
    it('emits edit event when card is clicked', async () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      await wrapper.trigger('click')

      expect(wrapper.emitted('edit')).toBeTruthy()
      expect(wrapper.emitted('edit')?.[0]).toEqual(['test-note-1'])
    })

    it('emits edit event when Enter key is pressed', async () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      await wrapper.trigger('keydown', { key: 'Enter' })

      expect(wrapper.emitted('edit')).toBeTruthy()
      expect(wrapper.emitted('edit')?.[0]).toEqual(['test-note-1'])
    })

    it('emits edit event when Space key is pressed', async () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      await wrapper.trigger('keydown', { key: ' ' })

      expect(wrapper.emitted('edit')).toBeTruthy()
      expect(wrapper.emitted('edit')?.[0]).toEqual(['test-note-1'])
    })

    it('emits delete event when delete button is clicked', async () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      // Find delete button (second button in actions)
      const buttons = wrapper.findAll('button')
      const deleteButton = buttons[1]
      
      await deleteButton.trigger('click')

      expect(wrapper.emitted('delete')).toBeTruthy()
      expect(wrapper.emitted('delete')?.[0]).toEqual(['test-note-1'])
    })

    it('emits toggle-todo event when todo checkbox is clicked', async () => {
      const note = createMockNote({
        todos: [
          { id: 'todo-1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      // Find todo item container
      const todoItem = wrapper.find('[role="checkbox"]')
      await todoItem.trigger('click')

      expect(wrapper.emitted('toggle-todo')).toBeTruthy()
      expect(wrapper.emitted('toggle-todo')?.[0]).toEqual(['test-note-1', 'todo-1'])
    })

    it('emits toggle-todo when Enter pressed on todo', async () => {
      const note = createMockNote({
        todos: [
          { id: 'todo-1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const todoItem = wrapper.find('[role="checkbox"]')
      await todoItem.trigger('keydown.enter')

      expect(wrapper.emitted('toggle-todo')).toBeTruthy()
    })

    it('emits toggle-todo when Space pressed on todo', async () => {
      const note = createMockNote({
        todos: [
          { id: 'todo-1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const todoItem = wrapper.find('[role="checkbox"]')
      await todoItem.trigger('keydown.space')

      expect(wrapper.emitted('toggle-todo')).toBeTruthy()
    })

    it('stops propagation when delete button is clicked', async () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const buttons = wrapper.findAll('button')
      const deleteButton = buttons[1]
      
      await deleteButton.trigger('click')

      // Should emit delete but not edit (card click)
      expect(wrapper.emitted('delete')).toBeTruthy()
      expect(wrapper.emitted('edit')).toBeFalsy()
    })

    it('stops propagation when todo is toggled', async () => {
      const note = createMockNote({
        todos: [
          { id: 'todo-1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const todoItem = wrapper.find('[role="checkbox"]')
      await todoItem.trigger('click')

      // Should emit toggle-todo but not edit (card click)
      expect(wrapper.emitted('toggle-todo')).toBeTruthy()
      expect(wrapper.emitted('edit')).toBeFalsy()
    })
  })

  describe('progress calculation', () => {
    it('displays correct progress percentage', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: true },
          { id: '2', text: 'Task 2', completed: true },
          { id: '3', text: 'Task 3', completed: false },
          { id: '4', text: 'Task 4', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('2 / 4')
    })

    it('displays 100% when all todos completed', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: true },
          { id: '2', text: 'Task 2', completed: true }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('2 / 2')
    })

    it('displays 0% when no todos completed', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: false },
          { id: '2', text: 'Task 2', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('0 / 2')
    })
  })

  describe('accessibility', () => {
    it('has role="button" on card', () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.attributes('role')).toBe('button')
    })

    it('has tabindex on card', () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.attributes('tabindex')).toBe('0')
    })

    it('has role="checkbox" on todo items', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const todoItem = wrapper.find('[role="checkbox"]')
      expect(todoItem.exists()).toBe(true)
    })

    it('has aria-checked on todo items', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: true },
          { id: '2', text: 'Task 2', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      // Find only the wrapper divs, not the inner checkbox buttons
      const todoItems = wrapper.findAll('[role="checkbox"][tabindex="0"]')
      expect(todoItems[0].attributes('aria-checked')).toBe('true')
      expect(todoItems[1].attributes('aria-checked')).toBe('false')
    })

    it('has tabindex on todo items', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Task 1', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const todoItem = wrapper.find('[role="checkbox"]')
      expect(todoItem.attributes('tabindex')).toBe('0')
    })
  })

  describe('styling', () => {
    it('applies line-through to completed todos', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Completed', completed: true },
          { id: '2', text: 'Not completed', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const html = wrapper.html()
      expect(html).toContain('line-through')
    })

    it('has hover effects classes', () => {
      const note = createMockNote()
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.classes()).toContain('hover:shadow-lg')
      expect(wrapper.classes()).toContain('transition-shadow')
    })
  })

  describe('edge cases', () => {
    it('handles empty todo text', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: '', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      expect(wrapper.text()).toContain('Без текста')
    })

    it('handles long title with line-clamp', () => {
      const note = createMockNote({
        title: 'Very long title that should be clamped to two lines maximum'
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      const titleElement = wrapper.find('.line-clamp-2')
      expect(titleElement.exists()).toBe(true)
    })

    it('handles todos with special characters', () => {
      const note = createMockNote({
        todos: [
          { id: '1', text: 'Todo with <script>alert("xss")</script>', completed: false }
        ]
      })
      const wrapper = mount(NoteCard, {
        props: { note }
      })

      // Vue should escape special characters
      expect(wrapper.html()).not.toContain('<script>')
    })
  })
})

