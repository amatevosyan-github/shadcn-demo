<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardHeader, CardContent } from '@/components/ui/card'

const props = withDefaults(
  defineProps<{
    count?: number
  }>(),
  {
    count: 6
  }
)
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <Card v-for="i in count" :key="i" class="animate-pulse">
      <CardHeader class="pb-4">
        <Skeleton class="h-6 w-3/4 mb-2" />
        <Skeleton class="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <div class="space-y-2">
          <div v-for="j in 3" :key="j" class="flex items-center gap-2">
            <Skeleton class="h-4 w-4 rounded" />
            <Skeleton class="h-4 flex-1" />
          </div>
        </div>
        <div class="mt-4 pt-4 border-t space-y-2">
          <div class="flex justify-between">
            <Skeleton class="h-3 w-16" />
            <Skeleton class="h-3 w-12" />
          </div>
          <Skeleton class="h-2 w-full rounded-full" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>

