import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync } from 'node:fs'
import { extname } from 'node:path'

// Bundle a self-contained Sites Worker. Express only serves dist/client.
function workerAssets() {
  const virtual = 'virtual:forma-assets'
  return {
    name: 'forma-assets',
    resolveId(id) {
      if (id === virtual) return '\0' + id
    },
    load(id) {
      if (id !== '\0' + virtual) return
      const types = {
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.html': 'text/html; charset=utf-8',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
      }
      const files = {}
      for (const name of readdirSync('dist/client', { recursive: true })) {
        if (!types[extname(name)]) continue
        files['/' + name.replaceAll('\\', '/')] = [
          readFileSync('dist/client/' + name, 'base64'),
          types[extname(name)],
        ]
      }
      return `
   const files=${JSON.stringify(files)}
   export function asset(path){
    const file=files[path==='/'?'/index.html':path]
    if(!file)return new Response('Not found',{status:404})
    return new Response(Uint8Array.from(atob(file[0]),c=>c.charCodeAt(0)),{headers:{
      'content-type':file[1],'cache-control':path.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache',
      'x-content-type-options':'nosniff'
    }})
   }`
    },
  }
}
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), isSsrBuild && workerAssets()],
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
  build: isSsrBuild
    ? { copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'index.js' } } }
    : { outDir: 'dist/client' },
}))
