import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import proyecto from '../../proyecto.json' with { type: 'json' }

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  server: {
    port: 3334,
    fs: { allow: [fileURLToPath(new URL('../../..', import.meta.url))] },
    proxy: {
      '/sanity': {
        target: `https://${proyecto.projectId}.api.sanity.io`,
        changeOrigin: true,
        rewrite: (ruta) => ruta.slice('/sanity'.length),
      },
    },
  },
  oxc: { jsx: { runtime: 'automatic' } },
})
