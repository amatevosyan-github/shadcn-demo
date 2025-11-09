<script setup lang="ts">
import { AlertDialogAction } from 'reka-ui'
import { Button } from '@/components/ui/button'
</script>

<template>
  <AlertDialogAction as-child>
    <Button>
      <slot />
    </Button>
  </AlertDialogAction>
</template>


