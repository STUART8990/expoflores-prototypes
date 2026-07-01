import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ⚠️ Cambiá 'expoflores-prototypes' por el nombre EXACTO de tu repo en GitHub
export default defineConfig({
  plugins: [react()],
  base: '/expoflores-prototypes/',
})
