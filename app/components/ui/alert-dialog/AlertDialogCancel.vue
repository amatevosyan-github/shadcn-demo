<script setup lang="ts">
import { AlertDialogCancel } from 'reka-ui'
import { Button } from '@/components/ui/button'
</script>

<template>
  <AlertDialogCancel as-child>
    <Button variant="outline">
      <slot />
    </Button>
  </AlertDialogCancel>
</template>


