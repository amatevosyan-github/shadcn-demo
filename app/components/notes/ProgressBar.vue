<script setup lang="ts">
const props = withDefaults(defineProps<{
  completed: number
  total: number
  showProgressLabel?: boolean
}>(), {
  showProgressLabel: true
})

const percentage = computed(() => {
  return props.total > 0 ? Math.round((props.completed / props.total) * 100) : 0
})
</script>

<template>
  <div class="space-y-2">
    <div v-if="showProgressLabel" class="flex items-center justify-between text-xs">
      <span class="text-muted-foreground">Прогресс</span>
      <span class="font-medium">
        {{ completed }} / {{ total }}
      </span>
    </div>
    <div class="w-full h-2 bg-secondary rounded-full overflow-hidden">
      <div
        class="h-full bg-primary transition-all duration-300"
        :style="{ width: `${percentage}%` }"
      />
    </div>
  </div>
</template>

