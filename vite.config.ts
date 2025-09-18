import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: {
    port: 5173,
    proxy: {
      '/cmd':  { target: 'http://localhost:8081', changeOrigin: true, rewrite: p => p.replace(/^\/cmd/, '') },
      '/proj': { target: 'http://localhost:8082', changeOrigin: true, rewrite: p => p.replace(/^\/proj/, '') },
      '/twin': { target: 'http://localhost:8083', changeOrigin: true, rewrite: p => p.replace(/^\/twin/, '') }
    }
  }
})
