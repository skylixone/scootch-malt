import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import scootchNotes from '../server/vite.js'

const here = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  root: here,
  plugins: [react(), scootchNotes()],
  server: { port: 5199, fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] } },
})
