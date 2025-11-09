<script setup lang="ts">
import { Plus, Moon, Sun, Search, Filter, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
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
import NoteCard from '@/components/notes/NoteCard.vue'
import NotesSkeleton from '@/components/notes/NotesSkeleton.vue'
import { useNotesStore } from '@/stores/notes'
import { useNoteFilters } from '@/composables/useNoteFilters'
import type { NoteStatus } from '@/types/note'

// SEO и мета-теги
useHead({
  title: 'Мои заметки',
  meta: [
    { name: 'description', content: 'Управляйте своими задачами и заметками эффективно' }
  ]
})

// Layout
definePageMeta({
  layout: 'default'
})

const notesStore = useNotesStore()
const { theme, toggleTheme } = useTheme()
const router = useRouter()

const noteToDelete = ref<string | null>(null)
const deleteDialogOpen = ref(false)
const isLoading = ref(true)
const filterPopoverOpen = ref(false)

// Filters
const {
  filters,
  filteredNotes,
  setSearchQuery,
  setStatus,
  setCategory,
  clearFilters,
  hasActiveFilters,
  activeFiltersCount,
  getNoteStatus
} = useNoteFilters(computed(() => notesStore.notesList))

// Simulate initial loading
onMounted(() => {
  setTimeout(() => {
    isLoading.value = false
  }, 300)
})

const handleCreateNote = () => {
  const newNote = notesStore.createNote()
  router.push(`/note/${newNote.id}`)
}

const handleEditNote = (id: string) => {
  router.push(`/note/${id}`)
}

const confirmDelete = (id: string) => {
  noteToDelete.value = id
  deleteDialogOpen.value = true
}

const handleDelete = () => {
  if (noteToDelete.value) {
    notesStore.deleteNote(noteToDelete.value)
    noteToDelete.value = null
  }
  deleteDialogOpen.value = false
}

const toggleTodoCompletion = (noteId: string, todoId: string) => {
  const note = notesStore.getNoteById(noteId)
  if (!note) return

  const todo = note.todos.find(t => t.id === todoId)
  if (!todo) return

  notesStore.updateTodoInNote(noteId, todoId, { completed: !todo.completed })
}

const getStatusLabel = (status: NoteStatus): string => {
  const labels: Record<NoteStatus, string> = {
    'all': 'Все',
    'new': 'Новые',
    'in-progress': 'В работе',
    'completed': 'Завершенные'
  }
  return labels[status]
}

const removeSearchFilter = () => {
  setSearchQuery('')
}

const removeStatusFilter = () => {
  setStatus('all')
}

const removeCategoryFilter = () => {
  setCategory(null)
}
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="container mx-auto px-4 py-8 max-w-6xl">
      <!-- Header -->
      <div class="flex flex-col gap-4 mb-8">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">Мои заметки</h1>
            <p class="text-muted-foreground mt-2">
              Управляйте своими задачами и заметками
            </p>
          </div>
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <Button @click="toggleTheme" variant="outline" size="icon" title="Переключить тему">
              <component :is="theme === 'dark' ? Sun : Moon" class="h-5 w-5" />
            </Button>
            <Button @click="handleCreateNote" size="lg" class="gap-2 flex-1 sm:flex-initial">
              <Plus class="h-5 w-5" />
              Создать заметку
            </Button>
          </div>
        </div>

        <!-- Search and Filters -->
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input
              :model-value="filters.searchQuery"
              @update:model-value="(val) => setSearchQuery(String(val))"
              placeholder="Поиск по названию..."
              class="pl-9"
              aria-label="Поиск заметок по названию"
            />
          </div>
          
          <Popover v-model:open="filterPopoverOpen">
            <PopoverTrigger as-child>
              <Button 
                variant="outline" 
                class="gap-2 relative"
                :aria-label="`Фильтры${activeFiltersCount > 0 ? `, применено: ${activeFiltersCount}` : ''}`"
              >
                <Filter class="h-4 w-4" />
                Фильтры
                <Badge v-if="activeFiltersCount > 0" variant="secondary" class="ml-1 px-1.5 py-0 h-5 min-w-5" aria-hidden="true">
                  {{ activeFiltersCount }}
                </Badge>
              </Button>
            </PopoverTrigger>
            <PopoverContent class="w-80" align="end">
              <div class="grid gap-4">
                <div class="space-y-2">
                  <h4 class="font-medium leading-none">
                    Фильтры заметок
                  </h4>
                  <p class="text-sm text-muted-foreground">
                    Настройте отображение заметок
                  </p>
                </div>
                
                <div class="grid gap-3">
                  <!-- Status Filter -->
                  <div class="grid gap-2">
                    <Label for="status-filter">Статус</Label>
                    <Select :model-value="filters.status" @update:model-value="(val) => setStatus(val as NoteStatus)">
                      <SelectTrigger id="status-filter">
                        <SelectValue placeholder="Выберите статус" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все</SelectItem>
                        <SelectItem value="new">Новые</SelectItem>
                        <SelectItem value="in-progress">В работе</SelectItem>
                        <SelectItem value="completed">Завершенные</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <!-- Category Filter -->
                  <div class="grid gap-2">
                    <Label for="category-filter">Категория</Label>
                    <Select :model-value="filters.category || 'all'" @update:model-value="(val) => setCategory(val === 'all' ? null : String(val))">
                      <SelectTrigger id="category-filter">
                        <SelectValue placeholder="Выберите категорию" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все категории</SelectItem>
                        <SelectItem 
                          v-for="category in notesStore.availableCategories" 
                          :key="category" 
                          :value="category"
                        >
                          {{ category }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button 
                  v-if="hasActiveFilters" 
                  @click="clearFilters(); filterPopoverOpen = false" 
                  variant="outline" 
                  class="w-full"
                >
                  Сбросить фильтры
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <!-- Active Filters Display -->
        <Transition name="fade-slide" mode="out-in">
          <div v-if="hasActiveFilters" class="flex flex-wrap gap-2">
            <TransitionGroup name="badge" tag="div" class="flex flex-wrap gap-2">
              <Badge v-if="filters.searchQuery" key="search" variant="secondary" class="gap-2">
                Поиск: "{{ filters.searchQuery }}"
                <button 
                  @click="removeSearchFilter" 
                  class="ml-1 hover:text-destructive transition-colors"
                  aria-label="Удалить фильтр поиска"
                >
                  <X class="h-3 w-3" />
                </button>
              </Badge>
              <Badge v-if="filters.status !== 'all'" key="status" variant="secondary" class="gap-2">
                {{ getStatusLabel(filters.status) }}
                <button 
                  @click="removeStatusFilter" 
                  class="ml-1 hover:text-destructive transition-colors"
                  aria-label="Удалить фильтр статуса"
                >
                  <X class="h-3 w-3" />
                </button>
              </Badge>
              <Badge v-if="filters.category" key="category" variant="secondary" class="gap-2">
                {{ filters.category }}
                <button 
                  @click="removeCategoryFilter" 
                  class="ml-1 hover:text-destructive transition-colors"
                  aria-label="Удалить фильтр категории"
                >
                  <X class="h-3 w-3" />
                </button>
              </Badge>
            </TransitionGroup>
          </div>
        </Transition>
      </div>

      <!-- Loading Skeleton -->
      <NotesSkeleton v-if="isLoading" :count="6" />

      <!-- Notes Grid -->
      <div v-else-if="filteredNotes.length > 0" class="overflow-hidden">
        <TransitionGroup
          name="note-card"
          tag="div"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          appear
        >
          <NoteCard
            v-for="note in filteredNotes"
            :key="note.id"
            :note="note"
            @edit="handleEditNote"
            @delete="confirmDelete"
            @toggle-todo="toggleTodoCompletion"
          />
        </TransitionGroup>
      </div>

      <!-- Empty State -->
      <Transition v-else name="fade-slide" mode="out-in">
        <div class="text-center py-20">
          <div class="mx-auto max-w-md">
            <template v-if="notesStore.notesList.length === 0">
              <h2 class="text-2xl font-semibold mb-2">Нет заметок</h2>
              <p class="text-muted-foreground mb-6">
                Создайте свою первую заметку, чтобы начать работу
              </p>
              <Button @click="handleCreateNote" size="lg" class="gap-2">
                <Plus class="h-5 w-5" />
                Создать первую заметку
              </Button>
            </template>
            <template v-else>
              <h2 class="text-2xl font-semibold mb-2">Ничего не найдено</h2>
              <p class="text-muted-foreground mb-6">
                Попробуйте изменить параметры фильтрации
              </p>
              <Button @click="clearFilters" variant="outline" size="lg" class="gap-2">
                <X class="h-5 w-5" />
                Сбросить фильтры
              </Button>
            </template>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Delete Confirmation Dialog -->
    <AlertDialog v-model:open="deleteDialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить заметку?</AlertDialogTitle>
          <AlertDialogDescription>
            Это действие нельзя отменить. Заметка будет удалена навсегда.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogOpen = false">
            Отмена
          </AlertDialogCancel>
          <AlertDialogAction @click="handleDelete">
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

