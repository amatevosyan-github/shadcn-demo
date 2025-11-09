import type { Note, NoteFilters, NoteStatus } from '@/types/note'

export const useNoteFilters = (notes: Ref<Note[]>) => {
  const filters = ref<NoteFilters>({
    searchQuery: '',
    status: 'all',
    category: null
  })

  const getNoteStatus = (note: Note): NoteStatus => {
    const totalTodos = note.todos.length
    
    if (totalTodos === 0) {
      return 'new'
    }
    
    const completedTodos = note.todos.filter(t => t.completed).length
    
    if (completedTodos === 0) {
      return 'new'
    }
    
    if (completedTodos === totalTodos) {
      return 'completed'
    }
    
    return 'in-progress'
  }

  const matchesSearch = (note: Note, query: string): boolean => {
    if (!query.trim()) return true
    
    const lowerQuery = query.toLowerCase()
    return note.title.toLowerCase().includes(lowerQuery)
  }

  const matchesStatus = (note: Note, status: NoteStatus): boolean => {
    if (status === 'all') return true
    return getNoteStatus(note) === status
  }

  const matchesCategory = (note: Note, category: string | null): boolean => {
    if (!category) return true
    return note.category === category
  }

  const filteredNotes = computed(() => {
    return notes.value.filter(note => {
      return (
        matchesSearch(note, filters.value.searchQuery) &&
        matchesStatus(note, filters.value.status) &&
        matchesCategory(note, filters.value.category)
      )
    })
  })

  const setSearchQuery = (query: string) => {
    filters.value.searchQuery = query
  }

  const setStatus = (status: NoteStatus) => {
    filters.value.status = status
  }

  const setCategory = (category: string | null) => {
    filters.value.category = category
  }

  const clearFilters = () => {
    filters.value = {
      searchQuery: '',
      status: 'all',
      category: null
    }
  }

  const hasActiveFilters = computed(() => {
    return (
      filters.value.searchQuery.trim() !== '' ||
      filters.value.status !== 'all' ||
      filters.value.category !== null
    )
  })

  const activeFiltersCount = computed(() => {
    let count = 0
    if (filters.value.searchQuery.trim()) count++
    if (filters.value.status !== 'all') count++
    if (filters.value.category) count++
    return count
  })

  return {
    filters: readonly(filters),
    filteredNotes,
    setSearchQuery,
    setStatus,
    setCategory,
    clearFilters,
    hasActiveFilters,
    activeFiltersCount,
    getNoteStatus
  }
}

