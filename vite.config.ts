import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export const projectIdentity = {
  name: 'Kassala Radio & Television',
  logoPath: '/icons/radio-mark.svg',
}

export default defineConfig({
  base: process.env.PAGES_ROOT || process.env.GITHUB_ACTIONS ? '/kassala-radio/' : '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        app: 'index.html',
        contact: 'contact.html',
        developer: 'dev.html',
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
})
