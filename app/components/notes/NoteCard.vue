<script setup lang="ts">
import { Trash2, Edit, Tag } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import ProgressBar from './ProgressBar.vue'
import type { Note, NoteStatus } from '@/types/note'

const props = defineProps<{
  note: Note
}>()

const emit = defineEmits<{
  edit: [noteId: string]
  delete: [noteId: string]
  'toggle-todo': [noteId: string, todoId: string]
}>()

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getPreviewTodos = computed(() => {
  return props.note.todos.slice(0, 3)
})

const remainingTodosCount = computed(() => {
  return Math.max(0, props.note.todos.length - 3)
})

const handleEdit = () => {
  emit('edit', props.note.id)
}

const handleDelete = (event: Event) => {
  event.stopPropagation()
  emit('delete', props.note.id)
}

const handleToggleTodo = (event: Event, todoId: string) => {
  event.stopPropagation()
  emit('toggle-todo', props.note.id, todoId)
}

const handleCardClick = () => {
  emit('edit', props.note.id)
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('edit', props.note.id)
  }
}

const getNoteStatus = (): NoteStatus => {
  const totalTodos = props.note.todos.length
  
  if (totalTodos === 0) {
    return 'new'
  }
  
  const completedTodos = props.note.todos.filter(t => t.completed).length
  
  if (completedTodos === 0) {
    return 'new'
  }
  
  if (completedTodos === totalTodos) {
    return 'completed'
  }
  
  return 'in-progress'
}

const getStatusLabel = (status: NoteStatus): string => {
  const labels: Record<NoteStatus, string> = {
    'all': 'Все',
    'new': 'Новая',
    'in-progress': 'В работе',
    'completed': 'Завершена'
  }
  return labels[status]
}

const getStatusVariant = (status: NoteStatus) => {
  const variants = {
    'all': 'default',
    'new': 'secondary',
    'in-progress': 'outline',
    'completed': 'default'
  }
  return variants[status] as 'default' | 'secondary' | 'outline'
}

const noteStatus = computed(() => getNoteStatus())
</script>

<template>
  <Card
    class="hover:shadow-lg transition-shadow cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    role="button"
    tabindex="0"
    @click="handleCardClick"
    @keydown="handleKeyDown"
  >
    <CardHeader class="pb-4">
      <div class="flex items-start justify-between gap-4">
        <CardTitle class="text-xl line-clamp-2 flex-1">
          {{ note.title || 'Без названия' }}
        </CardTitle>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            class="h-8 w-8"
            @click.stop="handleEdit"
          >
            <Edit class="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            class="h-8 w-8 text-destructive hover:text-destructive"
            @click="handleDelete"
          >
            <Trash2 class="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <!-- Badges -->
      <div class="flex flex-wrap gap-2 mt-3">
        <Badge v-if="note.category" variant="secondary" class="gap-1">
          <Tag class="h-3 w-3" />
          {{ note.category }}
        </Badge>
        <Badge :variant="getStatusVariant(noteStatus)">
          {{ getStatusLabel(noteStatus) }}
        </Badge>
      </div>
      
      <p class="text-xs text-muted-foreground mt-2">
        {{ formatDate(note.updatedAt) }}
      </p>
    </CardHeader>

    <CardContent>
      <div v-if="note.todos.length > 0" class="space-y-2">
        <TransitionGroup
          name="todo-preview"
          tag="div"
          class="space-y-2"
          appear
        >
          <div
            v-for="todo in getPreviewTodos"
            :key="todo.id"
            role="checkbox"
            tabindex="0"
            :aria-checked="String(todo.completed)"
            :data-completed="todo.completed || undefined"
            @click="(e) => handleToggleTodo(e, todo.id)"
            @keydown.enter.prevent="(e) => handleToggleTodo(e, todo.id)"
            @keydown.space.prevent="(e) => handleToggleTodo(e, todo.id)"
            class="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent/50 rounded px-2 py-1 -mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Checkbox 
              :modelValue="todo.completed"
              readonly
              class="flex-shrink-0"
            />
            <span
              class="line-clamp-1"
              :class="todo.completed ? 'line-through text-muted-foreground' : ''"
            >
              {{ todo.text || 'Без текста' }}
            </span>
          </div>
        </TransitionGroup>
        <p 
          v-if="remainingTodosCount > 0" 
          class="text-xs text-muted-foreground pt-2 cursor-pointer hover:underline"
        >
          +{{ remainingTodosCount }} задач
        </p>
      </div>
      <p 
        v-else 
        class="text-sm text-muted-foreground italic cursor-pointer"
      >
        Нет задач
      </p>

      <!-- Progress Bar -->
      <div 
        v-if="note.todos.length > 0" 
        class="mt-4 pt-4 border-t cursor-pointer"
      >
        <ProgressBar :completed="note.todos.filter(t => t.completed).length" :total="note.todos.length" />
      </div>
    </CardContent>
  </Card>
</template>

