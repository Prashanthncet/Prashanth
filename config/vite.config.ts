import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { seoPlugin } from '../scripts/seo-plugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL || 'https://prashanth-b.vercel.app'
  return {
    plugins: [react(), tailwindcss(), seoPlugin(siteUrl)],
    // The 3D game is a lazy chunk (~565 kB); the main bundle is ~520 kB.
    build: { chunkSizeWarningLimit: 650 },
  }
})
