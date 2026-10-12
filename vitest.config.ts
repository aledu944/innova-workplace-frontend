import { defineConfig } from 'vitest/config'
import viteReact from '@vitejs/plugin-react'

// Config aparte para no cargar los plugins de TanStack Start / Nitro en los tests.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [viteReact()],
})
