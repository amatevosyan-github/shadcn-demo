<script setup lang="ts">
/**
 * Default Layout
 * Базовый лейаут для основного приложения
 * Включает header, footer и управление темами
 */
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <!-- Header можно добавить здесь при необходимости -->
    <!-- <AppHeader /> -->
    
    <!-- Основной контент -->
    <main class="flex-1">
      <slot />
    </main>
    
    <!-- Footer можно добавить здесь при необходимости -->
    <!-- <AppFooter /> -->
  </div>
</template>

