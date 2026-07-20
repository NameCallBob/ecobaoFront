import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// GitHub Pages 部署在 https://<user>.github.io/ecobaoFront/ 之下,
// 因此 base 需設為 repo 名稱。本機開發 (dev) 則維持根路徑。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/ecobaoFront/' : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
}))
