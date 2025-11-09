<script setup lang="ts">
import { ArrowLeft, Save, Trash2, Undo2, Redo2, Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel
} from '@/components/ui/alert-dialog'
import TodoList from '@/components/notes/TodoList.vue'
import ProgressBar from '@/components/notes/ProgressBar.vue'
import { useNotesStore } from '@/stores/notes'
import { useNoteHistory } from '@/composables/useNoteHistory'
import { useTodoFilters } from '@/composables/useTodoFilters'
import type { Note, TodoFilterStatus } from '@/types/note'

// Layout
definePageMeta({
  layout: 'default'
})

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()
const { saveSnapshot, undoNote, redoNote, canUndo, canRedo, reset } = useNoteHistory()

const noteId = route.params.id as string
const originalNote = notesStore.getNoteById(noteId)

// Редирект если заметка не найдена
if (!originalNote) {
  router.push('/')
  throw new Error('Note not found')
}

// Локальное состояние для редактирования (клонируем через JSON для совместимости с Vue reactive)
const editedNote = ref<Note>(JSON.parse(JSON.stringify(originalNote)))
const hasChanges = ref(false)
const deleteDialogOpen = ref(false)
const cancelDialogOpen = ref(false)
const deleteNoteDialogOpen = ref(false)
const todoToDelete = ref<string | null>(null)
const isNewNote = ref(!originalNote.title && originalNote.todos.length === 0)
const newCategoryInput = ref('')
const showNewCategoryInput = ref(false)

// Todo filters
const {
  filterStatus,
  filteredTodos,
  setFilterStatus,
  activeCount,
  completedCount,
  totalCount
} = useTodoFilters(computed(() => editedNote.value.todos))

// Сохраняем начальное состояние в историю
onMounted(() => {
  saveSnapshot(editedNote.value)
})

// Отслеживаем изменения
watch(editedNote, (newVal) => {
  hasChanges.value = JSON.stringify(newVal) !== JSON.stringify(originalNote)
}, { deep: true })

// Computed свойство для v-model title
const noteTitle = computed({
  get: () => editedNote.value.title,
  set: (value: string) => {
    const newNote = { ...editedNote.value, title: value }
    saveSnapshot(newNote)
    editedNote.value = newNote
  }
})

// Computed свойство для category
const noteCategory = computed({
  get: () => editedNote.value.category || '__none__',
  set: (value: string) => {
    const newNote = { ...editedNote.value, category: value === '__none__' ? undefined : value }
    saveSnapshot(newNote)
    editedNote.value = newNote
  }
})

const handleAddNewCategory = () => {
  const trimmedName = newCategoryInput.value.trim()
  if (!trimmedName) return
  
  notesStore.addCategory(trimmedName)
  noteCategory.value = trimmedName
  newCategoryInput.value = ''
  showNewCategoryInput.value = false
}

const getTodoFilterLabel = (status: TodoFilterStatus): string => {
  const labels: Record<TodoFilterStatus, string> = {
    'all': 'Все',
    'active': 'Активные',
    'completed': 'Завершенные'
  }
  return labels[status]
}

const handleAddTodo = () => {
  const newNote = {
    ...editedNote.value,
    todos: [
      ...editedNote.value.todos,
      {
        id: crypto.randomUUID(),
        text: '',
        completed: false
      }
    ]
  }
  saveSnapshot(newNote)
  editedNote.value = newNote
}

const handleToggleTodo = (todoId: string) => {
  const todo = editedNote.value.todos.find(t => t.id === todoId)
  if (!todo) return

  const newNote = {
    ...editedNote.value,
    todos: editedNote.value.todos.map(t =>
      t.id === todoId ? { ...t, completed: !t.completed } : t
    )
  }

  saveSnapshot(newNote)
  editedNote.value = newNote
}

const handleUpdateTodoText = (todoId: string, text: string) => {
  const newNote = {
    ...editedNote.value,
    todos: editedNote.value.todos.map(t =>
      t.id === todoId ? { ...t, text } : t
    )
  }
  saveSnapshot(newNote)
  editedNote.value = newNote
}

const handleDeleteTodo = (todoId: string) => {
  todoToDelete.value = todoId
  deleteDialogOpen.value = true
}

const confirmDeleteTodo = () => {
  if (todoToDelete.value) {
    const newNote = {
      ...editedNote.value,
      todos: editedNote.value.todos.filter(t => t.id !== todoToDelete.value)
    }
    saveSnapshot(newNote)
    editedNote.value = newNote
    todoToDelete.value = null
  }
  deleteDialogOpen.value = false
}

const handleUndo = () => {
  const prevState = undoNote()
  if (prevState) {
    editedNote.value = prevState
  }
}

const handleRedo = () => {
  const nextState = redoNote()
  if (nextState) {
    editedNote.value = nextState
  }
}

const handleSave = () => {
  notesStore.updateNote(noteId, editedNote.value)
  hasChanges.value = false
  router.push('/')
}

const handleCancel = () => {
  const isEmpty = !editedNote.value.title.trim() && editedNote.value.todos.length === 0
  
  if (isEmpty && isNewNote.value) {
    notesStore.deleteNote(noteId)
    router.push('/')
  } else if (hasChanges.value) {
    cancelDialogOpen.value = true
  } else {
    router.push('/')
  }
}

const confirmCancel = () => {
  cancelDialogOpen.value = false
  router.push('/')
}

const saveAndExit = () => {
  handleSave()
  cancelDialogOpen.value = false
}

const confirmDeleteNote = () => {
  deleteNoteDialogOpen.value = true
}

const handleDeleteNote = () => {
  notesStore.deleteNote(noteId)
  deleteNoteDialogOpen.value = false
  router.push('/')
}

// Динамический title
useHead(() => ({
  title: editedNote.value.title || 'Редактирование заметки',
  meta: [
    { 
      name: 'description', 
      content: `Редактирование заметки: ${totalCount.value} задач, ${completedCount.value} выполнено` 
    }
  ]
}))
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="container mx-auto px-4 py-6 max-w-4xl">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 gap-3">
        <Button variant="ghost" @click="handleCancel" class="gap-2 justify-start">
          <ArrowLeft class="h-4 w-4" />
          Назад
        </Button>

        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <Button
            variant="outline"
            size="icon"
            :disabled="!canUndo"
            @click="handleUndo"
            title="Отменить"
            class="flex-shrink-0"
          >
            <Undo2 class="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            :disabled="!canRedo"
            @click="handleRedo"
            title="Повторить"
            class="flex-shrink-0"
          >
            <Redo2 class="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            @click="confirmDeleteNote"
            class="gap-2 text-destructive hover:text-destructive whitespace-nowrap flex-shrink-0"
            size="sm"
          >
            <Trash2 class="h-4 w-4" />
            <span class="hidden sm:inline">Удалить</span>
          </Button>
          <Button @click="handleSave" :disabled="!hasChanges" class="gap-2 whitespace-nowrap flex-shrink-0" size="sm">
            <Save class="h-4 w-4" />
            <span class="hidden sm:inline">Сохранить</span>
          </Button>
        </div>
      </div>

      <!-- Title -->
      <div class="mb-6">
        <Input
          v-model="noteTitle"
          placeholder="Название заметки"
          class="text-2xl font-bold h-auto py-3 border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-primary"
        />
      </div>

      <!-- Category Selector -->
      <div class="mb-6">
        <Label for="category-select" class="text-sm font-medium mb-2 block">Категория</Label>
        <div class="flex gap-2">
          <Select v-model="noteCategory" v-if="!showNewCategoryInput">
            <SelectTrigger id="category-select" class="flex-1">
              <SelectValue placeholder="Выберите категорию" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">Без категории</SelectItem>
              <SelectItem 
                v-for="category in notesStore.availableCategories" 
                :key="category" 
                :value="category"
              >
                {{ category }}
              </SelectItem>
            </SelectContent>
          </Select>
          <div v-else class="flex gap-2 flex-1">
            <Input
              v-model="newCategoryInput"
              placeholder="Название новой категории"
              @keyup.enter="handleAddNewCategory"
              class="flex-1"
            />
            <Button @click="handleAddNewCategory" size="sm">
              <Plus class="h-4 w-4" />
            </Button>
            <Button @click="showNewCategoryInput = false; newCategoryInput = ''" variant="outline" size="sm">
              Отмена
            </Button>
          </div>
          <Button 
            v-if="!showNewCategoryInput"
            @click="showNewCategoryInput = true" 
            variant="outline" 
            class="whitespace-nowrap"
          >
            <Plus class="h-4 w-4 mr-1" />
            Новая
          </Button>
        </div>
      </div>

      <!-- Progress -->
      <Transition name="progress-fade" mode="out-in">
        <Card v-if="totalCount > 0" class="mb-6">
          <CardContent class="py-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium">Прогресс выполнения</span>
              <Transition name="count-change" mode="out-in">
                <span :key="`${completedCount}-${totalCount}`" class="text-sm text-muted-foreground">
                  {{ completedCount }} / {{ totalCount }}
                </span>
              </Transition>
            </div>
            <ProgressBar :completed="completedCount" :total="totalCount" :show-progress-label="false" />
          </CardContent>
        </Card>
      </Transition>

      <!-- Todo Filters -->
      <div v-if="totalCount > 0" class="mb-4">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex gap-2">
            <Button
              v-for="status in ['all', 'active', 'completed'] as TodoFilterStatus[]"
              :key="status"
              @click="setFilterStatus(status)"
              :variant="filterStatus === status ? 'default' : 'outline'"
              size="sm"
              class="gap-2"
            >
              {{ getTodoFilterLabel(status) }}
              <span class="text-xs">
                {{ status === 'all' ? totalCount : status === 'active' ? activeCount : completedCount }}
              </span>
            </Button>
          </div>
          <p v-if="filterStatus !== 'all'" class="text-sm text-muted-foreground">
            Показано {{ filteredTodos.length }} из {{ totalCount }} задач
          </p>
        </div>
      </div>

      <!-- Todos -->
      <TodoList
        :todos="filteredTodos"
        :editable="true"
        @add="handleAddTodo"
        @toggle="handleToggleTodo"
        @update:text="handleUpdateTodoText"
        @delete="handleDeleteTodo"
      />
    </div>

    <!-- Delete Todo Dialog -->
    <AlertDialog v-model:open="deleteDialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить задачу?</AlertDialogTitle>
          <AlertDialogDescription>
            Это действие нельзя отменить.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogOpen = false">
            Отмена
          </AlertDialogCancel>
          <AlertDialogAction @click="confirmDeleteTodo">
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- Cancel Dialog -->
    <AlertDialog v-model:open="cancelDialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Несохраненные изменения</AlertDialogTitle>
          <AlertDialogDescription>
            У вас есть несохраненные изменения. Что вы хотите сделать?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter class="flex-col gap-2 sm:flex-row sm:flex-wrap sm:[&>*]:flex-1">
          <AlertDialogCancel @click="cancelDialogOpen = false">
            Продолжить редактирование
          </AlertDialogCancel>
          <Button variant="outline" @click="confirmCancel">
            Выйти без сохранения
          </Button>
          <AlertDialogAction @click="saveAndExit">
            Сохранить и выйти
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- Delete Note Dialog -->
    <AlertDialog v-model:open="deleteNoteDialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить заметку?</AlertDialogTitle>
          <AlertDialogDescription>
            Это действие нельзя отменить. Заметка будет удалена навсегда.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteNoteDialogOpen = false">
            Отмена
          </AlertDialogCancel>
          <AlertDialogAction @click="handleDeleteNote">
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

