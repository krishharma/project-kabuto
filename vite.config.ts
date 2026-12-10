/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Local: /. GitHub Pages CI sets VITE_BASE=/project-kabuto/
  base: process.env.VITE_BASE || '/',

  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/tests/**/*.{test,spec}.{ts,tsx}'],
  },
  server: {
    port: 5173,
    strictPort: false,
  },
})

