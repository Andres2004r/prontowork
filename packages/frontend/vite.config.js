import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Fuerza que el navegador siempre pida los archivos frescos
    // durante el desarrollo, sin usar caché
    headers: {
      'Cache-Control': 'no-store'
    }
  }
})
