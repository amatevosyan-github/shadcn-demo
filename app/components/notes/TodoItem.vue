<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import type { TodoItem } from '@/types/note'

const props = defineProps<{
  todo: TodoItem
  editable?: boolean
}>()

const emit = defineEmits<{
  toggle: [todoId: string]
  'update:text': [todoId: string, text: string]
  delete: [todoId: string]
}>()

const localText = ref(props.todo.text)

watch(() => props.todo.text, (newText) => {
  localText.value = newText
})

const handleToggle = () => {
  emit('toggle', props.todo.id)
}

const handleTextUpdate = () => {
  if (localText.value !== props.todo.text) {
    emit('update:text', props.todo.id, localText.value)
  }
}

const handleDelete = () => {
  emit('delete', props.todo.id)
}
</script>

<template>
  <div
    class="group flex items-center gap-3 p-4 rounded-lg border bg-card hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-ring/60"
    :data-completed="todo.completed || undefined"
  >
    <Checkbox
      :modelValue="todo.completed"
      @update:modelValue="handleToggle"
      class="flex-shrink-0"
    />
    <Input
      v-if="editable"
      v-model="localText"
      placeholder="Текст задачи"
      class="flex-1 border-0 focus-visible:ring-0 px-0"
      :class="todo.completed ? 'line-through text-muted-foreground' : ''"
      @blur="handleTextUpdate"
      @keydown.enter="handleTextUpdate"
    />
    <span
      v-else
      class="flex-1 line-clamp-1"
      :class="todo.completed ? 'line-through text-muted-foreground' : ''"
    >
      {{ todo.text || 'Без текста' }}
    </span>
    <Button
      v-if="editable"
      variant="ghost"
      size="icon"
      class="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive flex-shrink-0"
      @click="handleDelete"
    >
      <X class="h-4 w-4" />
    </Button>
  </div>
</template>

