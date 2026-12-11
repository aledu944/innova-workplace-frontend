import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { nitro } from 'nitro/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  // @uiw/react-md-editor importa .css desde sus módulos: en el SSR de dev Node no puede
  // cargarlos si quedan como externos, así que Vite los procesa.
  ssr: { noExternal: [/^@uiw\//] },
  optimizeDeps: {
    exclude: ['@tanstack/react-start-server', '@tanstack/start-server-core'],
  },
  plugins: [devtools(), tailwindcss(), tanstackStart(), nitro({ noExternals: true }), viteReact()],
})

export default config
