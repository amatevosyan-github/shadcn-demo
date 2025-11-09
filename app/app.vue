<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'

// Инициализируем тему при загрузке
const { initTheme } = useTheme()
initTheme()

// Устанавливаем базовые мета-теги
useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} | Заметки` : 'Заметки - Управление задачами'
  },
  meta: [
    { name: 'description', content: 'Современное приложение для управления заметками и задачами' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  htmlAttrs: {
    lang: 'ru'
  }
})
</script>

<template>
  <div id="app-root" class="min-h-screen bg-background text-foreground antialiased">
    <!-- Основной контент приложения -->
    <NuxtPage />
    
    <!-- Портал для модальных окон и toasts -->
    <div id="teleport-target"></div>
  </div>
</template>

<style>
/**
 * Глобальные стили приложения
 * Обеспечивают консистентное поведение на всех платформах
 */
#app-root {
  /* Обеспечиваем правильное поведение на iOS */
  min-height: 100vh;
  min-height: -webkit-fill-available;
  
  /* Улучшаем рендеринг текста */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* Фикс для iOS Safari */
@supports (-webkit-touch-callout: none) {
  #app-root {
    min-height: -webkit-fill-available;
  }
}
</style>
