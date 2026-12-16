import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/rivian-r2-companion/',
  publicDir: false,
  server: {
    fs: {
      // Preserve Vite's default exclusions and keep the owner's local guide private.
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/r2-owners-guide/**', '*.pdf'],
    },
  },
  plugins: [tailwindcss()],
  // Prebundle the optional worker dependency before Vite serves the initial page.
  optimizeDeps: { include: ['@huggingface/transformers'] },
  worker: { format: 'es' },
})
