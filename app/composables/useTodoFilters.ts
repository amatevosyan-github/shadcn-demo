import type { TodoItem, TodoFilters, TodoFilterStatus } from '@/types/note'

export const useTodoFilters = (todos: Ref<TodoItem[]>) => {
  const filterStatus = ref<TodoFilterStatus>('all')

  const filteredTodos = computed(() => {
    if (filterStatus.value === 'all') {
      return todos.value
    }
    
    if (filterStatus.value === 'active') {
      return todos.value.filter(todo => !todo.completed)
    }
    
    if (filterStatus.value === 'completed') {
      return todos.value.filter(todo => todo.completed)
    }
    
    return todos.value
  })

  const setFilterStatus = (status: TodoFilterStatus) => {
    filterStatus.value = status
  }

  const activeCount = computed(() => {
    return todos.value.filter(t => !t.completed).length
  })

  const completedCount = computed(() => {
    return todos.value.filter(t => t.completed).length
  })

  const totalCount = computed(() => {
    return todos.value.length
  })

  return {
    filterStatus: readonly(filterStatus),
    filteredTodos,
    setFilterStatus,
    activeCount,
    completedCount,
    totalCount
  }
}

