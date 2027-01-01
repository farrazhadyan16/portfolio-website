import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // The full Simple Icons set, for AnySkillIcon only. It points at the
      // CommonJS build so it is a different file from the 'react-icons/si' that
      // SkillIcon uses; sharing one file would put every icon in the main bundle.
      'simple-icons-all': fileURLToPath(new URL('./node_modules/react-icons/si/index.js', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
