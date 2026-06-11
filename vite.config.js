import { defineConfig } from 'vite'
import { resolve } from 'path'

const pages = [
  'index', 'platform', 'technology', 'security', 'results', 'pricing',
  'customer-operations', 'back-office', 'data-operations', 'trust-safety',
  'insights', 'about',
]

export default defineConfig({
  base: './',
  server: { open: true },
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
})
