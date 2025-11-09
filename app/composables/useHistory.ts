export interface UseHistoryOptions {
  maxSnapshots?: number
}

/**
 * Deep clone helper using JSON serialization
 * More reliable than structuredClone for Vue reactive objects
 */
const deepClone = <T>(obj: T): T => {
  try {
    return JSON.parse(JSON.stringify(obj))
  } catch (error) {
    console.error('[useHistory] Failed to clone object:', error)
    return obj
  }
}

/**
 * Generic history manager with undo/redo functionality
 */
export const useHistory = <T>(options: UseHistoryOptions = {}) => {
  const { maxSnapshots = 50 } = options
  
  const history = ref<T[]>([])
  const currentIndex = ref(-1)

  const saveState = (state: T): void => {
    // Validate state
    if (state === null || state === undefined) {
      console.warn('[useHistory] Attempted to save invalid state')
      return
    }

    // Remove all states after current index (branching)
    if (currentIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, currentIndex.value + 1)
    }

    // Clone and add new state
    const clonedState = deepClone(state)
    history.value.push(clonedState)
    currentIndex.value++

    // Limit history size
    if (history.value.length > maxSnapshots) {
      history.value.shift()
      currentIndex.value--
    }
  }

  const undo = (): T | null => {
    if (canUndo.value) {
      currentIndex.value--
      const state = history.value[currentIndex.value]
      return state ? deepClone(state) : null
    }
    return null
  }

  const redo = (): T | null => {
    if (canRedo.value) {
      currentIndex.value++
      const state = history.value[currentIndex.value]
      return state ? deepClone(state) : null
    }
    return null
  }

  const canUndo = computed(() => currentIndex.value > 0)
  const canRedo = computed(() => currentIndex.value < history.value.length - 1)

  const reset = (): void => {
    history.value = []
    currentIndex.value = -1
  }

  const clear = (): void => {
    history.value = []
    currentIndex.value = -1
  }

  const getHistory = () => {
    return {
      snapshots: history.value.length,
      currentIndex: currentIndex.value,
      canUndo: canUndo.value,
      canRedo: canRedo.value
    }
  }

  return {
    saveState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
    clear,
    getHistory
  }
}


