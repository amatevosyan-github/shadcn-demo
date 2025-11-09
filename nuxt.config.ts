// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false, // Client-side rendering only
  modules: ['shadcn-nuxt', '@pinia/nuxt'],
  css: ['./app/assets/css/tailwind.css', './app/assets/css/animations.css'],
  vite: {
    plugins: [
      // @ts-expect-error - Vite plugin type compatibility issue
      tailwindcss(),
    ],
  },
  shadcn: {
    /**
     * Prefix for all the imported component
     */
    prefix: '',
    /**
     * Directory that the component lives in.
     * @default "./components/ui"
     */
    componentDir: './components/ui'
  }
})
