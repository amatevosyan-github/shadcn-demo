<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import TodoItem from './TodoItem.vue'
import type { TodoItem as TodoItemType } from '@/types/note'

const props = defineProps<{
  todos: TodoItemType[]
  editable?: boolean
}>()

const emit = defineEmits<{
  add: []
  toggle: [todoId: string]
  'update:text': [todoId: string, text: string]
  delete: [todoId: string]
}>()

const handleAdd = () => {
  emit('add')
}

const handleToggle = (todoId: string) => {
  emit('toggle', todoId)
}

const handleUpdateText = (todoId: string, text: string) => {
  emit('update:text', todoId, text)
}

const handleDelete = (todoId: string) => {
  emit('delete', todoId)
}
</script>

<template>
  <div class="space-y-4">
    <div class="overflow-hidden relative">
      <TransitionGroup
        name="todo-item"
        tag="div"
        class="space-y-3 relative"
        appear
      >
        <TodoItem
          v-for="todo in todos"
          :key="todo.id"
          :todo="todo"
          :editable="editable"
          @toggle="handleToggle"
          @update:text="handleUpdateText"
          @delete="handleDelete"
        />
      </TransitionGroup>
    </div>

    <Button
      v-if="editable"
      @click="handleAdd"
      variant="outline"
      class="w-full gap-2 border-dashed"
    >
      <Plus class="h-4 w-4" />
      Добавить задачу
    </Button>

    <div v-if="todos.length === 0" class="text-center py-12 text-muted-foreground">
      <p>{{ editable ? 'Нет задач. Добавьте первую задачу, чтобы начать.' : 'Нет задач' }}</p>
    </div>
  </div>
</template>

