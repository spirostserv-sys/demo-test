import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths, so the build also works from a sub-folder (e.g. GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
})
